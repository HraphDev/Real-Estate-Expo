import { categories } from '@/constants/data';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState, useEffect } from 'react'; // Add useEffect
import { ScrollView, Text, TouchableOpacity } from 'react-native';

const Filters = () => {
    const params = useLocalSearchParams<{filter?: string}>();
    const [selectedCategory, setSelectedCategory] = useState<string>('All');
    
    // Sync with URL params when they change
    useEffect(() => {
        if (params.filter) {
            setSelectedCategory(params.filter);
        } else {
            setSelectedCategory('All');
        }
    }, [params.filter]);

    const handleCategoryPress = (category: string) => {
        const newCategory = selectedCategory === category ? 'All' : category;
        setSelectedCategory(newCategory);
        
        // Update URL params - if 'All', remove the filter param
        if (newCategory === 'All') {
            router.setParams({ filter: undefined });
        } else {
            router.setParams({ filter: newCategory });
        }
    }
    
    return (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className='mt-3 mb-2'>
            {categories.map((item, index) => (
                <TouchableOpacity 
                    key={index} 
                    onPress={() => handleCategoryPress(item.category)} 
                    className={`flex flex-col items-start mr-4 px-4 py-2 rounded-full ${
                        selectedCategory === item.category 
                            ? 'bg-primary-300' 
                            : 'bg-black-100 border border-primary-200'
                    }`}
                >
                    <Text className={`text-sm ${
                        selectedCategory === item.category 
                            ? 'text-white font-rubik-bold mt-0.5' 
                            : 'text-black-300 font-rubik'
                    }`}>
                        {item.title}
                    </Text>
                </TouchableOpacity>
            ))}
        </ScrollView>
    )
}

export default Filters;