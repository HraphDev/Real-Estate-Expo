// lib/appwrite.ts
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { Account, Avatars, Client, Databases, ID, Models, OAuthProvider, Query, Storage } from 'react-native-appwrite';

export const config = { 
    platform: 'com.rst.restate',
    endpoint: process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT || '',
    projectId: process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID || '',
    databaseId: process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID || '',
    agentsCollectionId: process.env.EXPO_PUBLIC_APPWRITE_AGENTS_COLLECTION_ID || '',
    galleriesCollectionId: process.env.EXPO_PUBLIC_APPWRITE_GALLERIES_COLLECTION_ID || '',
    propertiesCollectionId: process.env.EXPO_PUBLIC_APPWRITE_PROPERTIES_COLLECTION_ID || '',
    reviewsCollectionId: process.env.EXPO_PUBLIC_APPWRITE_REVIEWS_COLLECTION_ID || '',
}

export const client = new Client();

client
    .setEndpoint(config.endpoint)
    .setProject(config.projectId)
    .setPlatform(config.platform);

export const account = new Account(client);
export const avatars = new Avatars(client);
export const databases = new Databases(client);
export const storage = new Storage(client);

export interface PropertyDocument extends Models.Document {
    name: string;
    address: string;
    price: number;
    rating: string;
    image: string;
    type?: string;
    bedrooms?: number;
    bathrooms?: number;
    area?: number;
    agentId?: string;
    
    description?: string;
}

export interface AgentDocument extends Models.Document {
    name: string;
    email: string;
    phone: string;
    avatar: string;
}

export async function login() {
    try {
        const redirectUri = Linking.createURL('/');
        const response = await account.createOAuth2Token(
            OAuthProvider.Google, 
            redirectUri
        );
        
        if (!response) throw new Error('Failed to Login');

        const browserResult = await WebBrowser.openAuthSessionAsync(
            response.toString(),
            redirectUri 
        );

        if (browserResult.type !== 'success') {
            throw new Error('Authentication cancelled');
        }

        const url = new URL(browserResult.url);
        const secret = url.searchParams.get('secret');
        const userId = url.searchParams.get('userId');

        if (!secret || !userId) {
            throw new Error('Missing authentication parameters');
        }
        
        const session = await account.createSession(userId, secret);

        if (!session) throw new Error('Failed to create session');

        return true;
    } catch (error) {
        console.error('Login error:', error);
        return false;
    }
}

export async function logout() {
    try {
        await account.deleteSession('current');
        return true;
    } catch (error) {
        console.error('Logout error:', error);
        return false;
    }
}

export async function getUser() {
    try {
        const response = await account.get();
        if (response.$id) {
            // Check if user has a custom avatar URL, otherwise use initials
            let avatarUrl = response.prefs?.avatar || '';
            
            if (!avatarUrl) {
                // Use initials avatar as fallback
                const userAvatar = avatars.getInitials(response.name || 'U', 100, 100);
                avatarUrl = userAvatar.toString();
            }
            
            return {
                ...response, 
                avatar: avatarUrl,
                name: response.name || '',
                email: response.email || '',
                phone: response.prefs?.phone || '',
                bio: response.prefs?.bio || '',
            };
        }
        return null;
    } catch (error) {
        console.error('Get user error:', error);
        return null;
    }
}

export async function getCurrentUser() {
    try {
        const session = await account.getSession('current');
        if (!session) return null;
        
        const user = await account.get();
        return user;
    } catch (error) {
        console.error('Get current user error:', error);
        return null;
    }
}

export async function getLatestProperties(): Promise<PropertyDocument[]> {
    try {
        const result = await databases.listDocuments(
            config.databaseId!,
            config.propertiesCollectionId!
        );
        
        // Type assertion to handle the document conversion
        const documents = result.documents as unknown as PropertyDocument[];
        
        // Sort by creation date descending and limit to 5
        return documents
            .sort((a, b) => new Date(b.$createdAt).getTime() - new Date(a.$createdAt).getTime())
            .slice(0, 5);
    } catch (error) {
        console.error('Get latest properties error:', error);
        return [];
    }
}

export async function getProperties(params?: {
    filter?: string;
    query?: string;
    limit?: number;
}): Promise<PropertyDocument[]> {
    try {
        const buildQuery: any[] = [Query.orderDesc('$createdAt')];
        
        // Add filter for property type (House, Condo, etc.)
        if (params?.filter && params.filter !== 'All') {
            buildQuery.push(Query.equal('type', params.filter));
        }
        
        // Add search query for text search
        if (params?.query) {
            buildQuery.push(
                Query.or([
                    Query.search('name', params.query),
                    Query.search('address', params.query),
                    Query.search('type', params.query),
                ])
            );
        }
        
        if (params?.limit) buildQuery.push(Query.limit(params.limit));
        
        const result = await databases.listDocuments(
            config.databaseId!,
            config.propertiesCollectionId!,
            buildQuery
        );
        
        return result.documents as unknown as PropertyDocument[];
    } catch (error) {
        console.error('Get properties error:', error);
        return [];
    }
}

// Update user profile using Appwrite Account prefs
export const updateUserProfile = async (userId: string, data: any) => {
  try {
    // Update basic account info
    if (data.name) {
      await account.updateName(data.name);
    }
    
    if (data.email) {
      // Note: Changing email might require verification
      // await account.updateEmail(data.email, '');
    }
    
    // Store custom fields in prefs (preferences)
    const prefs: any = {};
    
    if (data.avatar) {
      prefs.avatar = data.avatar;
    }
    
    if (data.phone) {
      prefs.phone = data.phone;
    }
    
    if (data.bio) {
      prefs.bio = data.bio;
    }
    
    // Update preferences if we have any
    if (Object.keys(prefs).length > 0) {
      await account.updatePrefs(prefs);
    }
    
    return true;
  } catch (error) {
    console.error('Update profile error:', error);
    return false;
  }
}

export const deleteAccount = async (userId: string) => {
  try {
    // Note: Deleting account requires special permissions
    // This might not work without proper setup
    console.warn('Account deletion might require additional setup in Appwrite');
    
    // Alternative: Just delete the session (logout)
    await account.deleteSession('current');
    return true;
    
    // If you want actual account deletion, you need to:
    // 1. Enable account deletion in Appwrite console
    // 2. Use: await account.delete();
    
  } catch (error) {
    console.error('Delete account error:', error);
    return false;
  }
}

export const uploadImage = async (imageUri: string) => {
  try {
    const response = await fetch(imageUri);
    const blob = await response.blob();
    
    // Create a FormData-like object
    const file = {
      name: `${Date.now()}-profile.jpg`,
      type: 'image/jpeg',
      size: blob.size,
      uri: imageUri,
    };
    
    const result = await storage.createFile(
      'default', // Use 'default' bucket or your specific bucket ID
      ID.unique(),
      file
    );
    
    // Get the file URL
    const fileUrl = storage.getFilePreview(
      'default', // Same bucket ID
      result.$id
    );
    
    return { ...result, href: fileUrl.toString() };
  } catch (error) {
    console.error('Upload image error:', error);
    return null;
  }

  
}
export async function getPropertyById({ id }: { id: string }): Promise<PropertyDocument | null> {
  try {
    const result = await databases.getDocument(
      config.databaseId!,
      config.propertiesCollectionId!,
      id
    );
    
    // Type assertion to handle the document conversion
    return result as unknown as PropertyDocument;
  } catch (error) {
    console.error('Get property by ID error:', error);
    return null;
  }
}
export { ID };

