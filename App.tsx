import React, { useState, useEffect } from 'react';
import { MedicalDevice } from './types';
import { DEVICE_LIST } from './constants';
import Header from './components/Header';
import DeviceCard from './components/DeviceCard';
import DeviceDetailModal from './components/DeviceDetailModal';
import SearchBar from './components/SearchBar';

const SkeletonCard: React.FC = () => (
  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg dark:shadow-2xl dark:shadow-gray-950/50 overflow-hidden animate-pulse">
    <div className="w-full h-48 bg-gray-200 dark:bg-gray-700"></div>
    <div className="p-6">
      <div className="h-6 rounded bg-gray-200 dark:bg-gray-700 mb-3 w-3/4"></div>
      <div className="h-4 rounded bg-gray-200 dark:bg-gray-700 mb-2 w-full"></div>
      <div className="h-4 rounded bg-gray-200 dark:bg-gray-700 w-5/6"></div>
      <div className="mt-4 h-5 w-24 bg-gray-200 dark:bg-gray-700 rounded"></div>
    </div>
  </div>
);

interface CategoryFilterProps {
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

const CategoryFilter: React.FC<CategoryFilterProps> = ({ categories, selectedCategory, onSelectCategory }) => {
  return (
    <div className="mb-8 flex items-center justify-center flex-wrap gap-2">
      {categories.map((category) => (
        <button
          key={category}
          onClick={() => onSelectCategory(category)}
          className={`px-4 py-2 text-sm font-semibold rounded-full transition-all duration-200 ${
            selectedCategory === category
              ? 'bg-teal-600 text-white shadow-md'
              : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-teal-50 dark:hover:bg-gray-700'
          }`}
        >
          {category}
        </button>
      ))}
    </div>
  );
};


const App: React.FC = () => {
  const [devices, setDevices] = useState<MedicalDevice[]>([]);
  const [filteredDevices, setFilteredDevices] = useState<MedicalDevice[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<MedicalDevice | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');
  const [language, setLanguage] = useState<'ar' | 'en'>(() => (localStorage.getItem('language') as 'ar' | 'en') || 'ar');
  
  const allCategoryKey = language === 'ar' ? 'الكل' : 'All';
  const [selectedCategory, setSelectedCategory] = useState(allCategoryKey);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  useEffect(() => {
    if (language === 'ar') {
      document.documentElement.lang = 'ar';
      document.documentElement.dir = 'rtl';
      localStorage.setItem('language', 'ar');
    } else {
      document.documentElement.lang = 'en';
      document.documentElement.dir = 'ltr';
      localStorage.setItem('language', 'en');
    }
    // Reset category filter when language changes
    setSelectedCategory(language === 'ar' ? 'الكل' : 'All');
  }, [language]);


  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setDevices(DEVICE_LIST);
      setIsLoading(false);
    }, 1000); 
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isLoading) {
      const lowercasedQuery = searchQuery.toLowerCase();
      const results = devices.filter(device => {
        const matchesCategory = selectedCategory === allCategoryKey || (language === 'ar' ? device.arabicCategory : device.category) === selectedCategory;
        const matchesSearch = device.name.toLowerCase().includes(lowercasedQuery) ||
                              device.arabicName.toLowerCase().includes(lowercasedQuery);
        return matchesCategory && matchesSearch;
      });
      setFilteredDevices(results);
    }
  }, [searchQuery, selectedCategory, devices, isLoading, language, allCategoryKey]);

  const handleSelectDevice = (device: MedicalDevice) => {
    setSelectedDevice(device);
  };

  const handleCloseModal = () => {
    setSelectedDevice(null);
  };
  
  const toggleLanguage = () => {
    setLanguage(prev => prev === 'ar' ? 'en' : 'ar');
  };

  const categories = [allCategoryKey, ...Array.from(new Set(devices.map(d => language === 'ar' ? d.arabicCategory : d.category)))];

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen text-gray-800 dark:text-gray-200 font-sans">
      <Header 
        isDarkMode={isDarkMode} 
        toggleDarkMode={() => setIsDarkMode(!isDarkMode)}
        language={language}
        toggleLanguage={toggleLanguage}
      />
      <main className="container mx-auto p-4 md:p-8">
        <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-extrabold text-teal-600 dark:text-teal-500 mb-2">
                {language === 'ar' ? 'موسوعة الأجهزة الطبية' : 'Medical Devices Encyclopedia'}
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400">
                {language === 'ar' ? 'دليلك الشامل لفهم عمل الأعطال الشائعة وحلولها' : 'Your comprehensive guide to understanding operation, common faults, and solutions'}
            </p>
        </div>
        
        <SearchBar searchQuery={searchQuery} setSearchQuery={setSearchQuery} language={language} />
        
        {!isLoading && <CategoryFilter categories={categories} selectedCategory={selectedCategory} onSelectCategory={setSelectedCategory} />}

        {isLoading ? (
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {Array.from({ length: 8 }).map((_, index) => <SkeletonCard key={index} />)}
           </div>
        ) : filteredDevices.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredDevices.map(device => (
              <DeviceCard key={device.id} device={device} onSelect={handleSelectDevice} language={language} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="inline-block bg-teal-100 dark:bg-teal-900/50 text-teal-600 dark:text-teal-400 p-6 rounded-full text-5xl mb-4">
                <i className="fa-solid fa-magnifying-glass"></i>
            </div>
            <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                {language === 'ar' ? 'لا توجد نتائج' : 'No Results Found'}
            </h3>
            <p className="text-lg text-gray-500 dark:text-gray-400 mt-2">
                {language === 'ar' ? 'لم يتم العثور على أجهزة تطابق بحثك. حاول استخدام مصطلحات أو فئات مختلفة.' : 'No devices matched your search. Try different keywords or categories.'}
            </p>
          </div>
        )}
      </main>

      {selectedDevice && (
        <DeviceDetailModal 
          device={selectedDevice} 
          onClose={handleCloseModal} 
          language={language}
        />
      )}
    </div>
  );
};

export default App;