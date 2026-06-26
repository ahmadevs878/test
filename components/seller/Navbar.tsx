import React from 'react';
import { assets } from '../../assets/assets';
import Image from 'next/image';
import { useRouter } from 'next/router';

interface NavbarProps {
    // Add any props if needed
}

const Navbar: React.FC<NavbarProps> = () => {
    const router = useRouter();

    const handleLogoClick = (): void => {
        router.push('/');
    };

    const handleLogout = (): void => {
        // Add logout logic here
        // For example: router.push('/login') or call logout API
        console.log('Logout clicked');
    };

    return (
        <div className='flex items-center px-4 md:px-8 py-3 justify-between border-b'>
            <Image 
                onClick={handleLogoClick}
                className='w-28 lg:w-32 cursor-pointer' 
                src={assets.logo} 
                alt="Logo" 
                priority // Optional: for faster loading of above-the-fold images
            />
            <button 
                className='bg-gray-600 text-white px-5 py-2 sm:px-7 sm:py-2 rounded-full text-xs sm:text-sm hover:bg-gray-700 transition-colors duration-200'
                onClick={handleLogout}
                aria-label="Logout"
            >
                Logout
            </button>
        </div>
    );
};

export default Navbar;