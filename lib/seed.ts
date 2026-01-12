import { ID } from "react-native-appwrite";
import { config, databases } from "./appwrite";
import {
    agentImages,
    galleryImages,
    propertiesImages
} from "./data";

const COLLECTIONS = {
  AGENT: config.agentsCollectionId,
  REVIEWS: config.reviewsCollectionId,
  GALLERY: config.galleriesCollectionId,
  PROPERTY: config.propertiesCollectionId,
};

const propertyTypes = [
  "House",
  "Townhouse",
  "Condo",
  "Duplex",
  "Studio",
  "Villa",
  "Apartment",
  "Other",
];

const facilities = [
  "Laundry",
  "Parking",
  "Gym",
  "Wifi",
  "Pet-friendly",
];

function getRandomSubset<T>(
  array: T[],
  minItems: number,
  maxItems: number
): T[] {
  if (minItems > maxItems) {
    throw new Error("minItems cannot be greater than maxItems");
  }
  if (minItems < 0 || maxItems > array.length) {
    throw new Error(
      "minItems or maxItems are out of valid range for the array"
    );
  }

  const subsetSize =
    Math.floor(Math.random() * (maxItems - minItems + 1)) + minItems;

  const arrayCopy = [...array];

  for (let i = arrayCopy.length - 1; i > 0; i--) {
    const randomIndex = Math.floor(Math.random() * (i + 1));
    [arrayCopy[i], arrayCopy[randomIndex]] = [
      arrayCopy[randomIndex],
      arrayCopy[i],
    ];
  }

  return arrayCopy.slice(0, subsetSize);
}

async function seed() {
  try {
    // Clear existing data from all collections
    for (const key in COLLECTIONS) {
      const collectionId = COLLECTIONS[key as keyof typeof COLLECTIONS];
      const documents = await databases.listDocuments(
        config.databaseId!,
        collectionId!
      );
      for (const doc of documents.documents) {
        await databases.deleteDocument(
          config.databaseId!,
          collectionId!,
          doc.$id
        );
      }
    }

    console.log("Cleared all existing data.");

    // Seed Agents - FIXED: Use correct schema from agents table
    const agents = [];
    for (let i = 1; i <= 5; i++) {
      const agent = await databases.createDocument(
        config.databaseId!,
        COLLECTIONS.AGENT!,
        ID.unique(),
        {
          name: `Agent ${i}`,
          email: `agent${i}@example.com`,
          // From ag.jpg: agents have 'avatar' column, but it's a URL field
          // Using the correct field name and value
          avatar: agentImages[Math.floor(Math.random() * agentImages.length)],
        }
      );
      agents.push(agent);
    }
    console.log(`Seeded ${agents.length} agents.`);

    // Seed Reviews - FIXED: Use correct schema from reviews table
    const reviews = [];
    for (let i = 1; i <= 20; i++) {
      const review = await databases.createDocument(
        config.databaseId!,
        COLLECTIONS.REVIEWS!,
        ID.unique(),
        {
          name: `Reviewer ${i}`,
          // From rev.jpg: reviews have 'name', 'review', 'rating', 'property' fields
          // The error says "avatar" is unknown attribute, so remove it
          review: `This is a review by Reviewer ${i}. The property was excellent and I would recommend it to others.`,
          rating: Math.floor(Math.random() * 5) + 1, // Rating between 1 and 5
          // 'property' is a Many to one relationship, will link later
        }
      );
      reviews.push(review);
    }
    console.log(`Seeded ${reviews.length} reviews.`);

    // Seed Galleries - FIXED: Use correct schema from gallery table
    const galleries = [];
    for (const image of galleryImages) {
      const gallery = await databases.createDocument(
        config.databaseId!,
        COLLECTIONS.GALLERY!,
        ID.unique(),
        { 
          image, // From gallery.jpg: galleries have 'Image' field
          // 'Std' field is auto-generated as $id
        }
      );
      galleries.push(gallery);
    }

    console.log(`Seeded ${galleries.length} galleries.`);

    // Seed Properties - FIXED: Use correct schema from properties table
    for (let i = 1; i <= 20; i++) {
      const assignedAgent = agents[Math.floor(Math.random() * agents.length)];

      const assignedReviews = getRandomSubset(reviews, 5, 7); // 5 to 7 reviews
      const assignedGalleries = getRandomSubset(galleries, 3, 8); // 3 to 8 galleries

      const selectedFacilities = facilities
        .sort(() => 0.5 - Math.random())
        .slice(0, Math.floor(Math.random() * facilities.length) + 1);

      const image =
        propertiesImages.length - 1 >= i
          ? propertiesImages[i]
          : propertiesImages[
              Math.floor(Math.random() * propertiesImages.length)
            ];

      const property = await databases.createDocument(
        config.databaseId!,
        COLLECTIONS.PROPERTY!,
        ID.unique(),
        {
          // From properties table schema
          name: `Property ${i}`,
          type: propertyTypes[Math.floor(Math.random() * propertyTypes.length)],
          description: `This is a beautiful property located in a prime area. Features include modern amenities and spacious rooms. Perfect for ${Math.floor(Math.random() * 5) + 1} bedroom family.`,
          address: `${Math.floor(Math.random() * 1000) + 1} Property Street, City ${i}`,
          // geolocation should be coordinates like "latitude,longitude"
          geolocation: `${(Math.random() * 180 - 90).toFixed(6)}, ${(Math.random() * 360 - 180).toFixed(6)}`,
          price: Math.floor(Math.random() * 900000) + 100000, // More realistic prices
          area: Math.floor(Math.random() * 3000) + 500,
          bedrooms: Math.floor(Math.random() * 5) + 1,
          bathrooms: Math.floor(Math.random() * 5) + 1,
          rating: Math.floor(Math.random() * 5) + 1,
          facilities: selectedFacilities,
          image: image,
          agent: assignedAgent.$id, // Many to one relationship
          // Note: 'gallery' and 'reviews' fields might need to be handled differently
          // depending on how Appwrite handles relationships
          // gallery: assignedGalleries.map((gallery) => gallery.$id),
          // reviews: assignedReviews.map((review) => review.$id),
        }
      );

      // Update reviews to link to this property
      for (const review of assignedReviews) {
        await databases.updateDocument(
          config.databaseId!,
          COLLECTIONS.REVIEWS!,
          review.$id,
          {
            property: property.$id
          }
        );
      }

      // Update galleries to link to this property if needed
      // (Depending on your relationship setup)

      console.log(`Seeded property: ${property.name}`);
    }

    console.log("Data seeding completed.");
  } catch (error) {
    console.error("Error seeding data:", error);
    // Log more details about the error
    if (error instanceof Error) {
      console.error("Error details:", error.message);
    }
  }
}

export default seed;