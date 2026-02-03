import { useEffect, useState } from 'react';
import SectionSlider from '../SectionSlider/SectionSlider';
import useProducts from '../../hooks/useProducts';

const NewArrivals = () => {
    const [products, isLoading] = useProducts([]);
    const [showSlider, setShowSlider] = useState(false);

    useEffect(() => {
        console.log('Data is loading:', isLoading);
        console.log('Products:', products);

        // Wait for layout + data to be ready
        if (!isLoading && products.length > 0) {
            const timeout = setTimeout(() => {
                console.log('Showing slider...');
                setShowSlider(true);
            }, 300); // Increased delay to 300ms

            return () => clearTimeout(timeout);
        }
    }, [isLoading, products]);

    const newProducts = [...products].reverse().slice(0, 15);

    return (
        <div className='mt-3 bg-white py-4'>
            <h2 className='text-lg md:text-xl pb-4 font-semibold'>New Arrivals</h2>

            {showSlider && <SectionSlider products={newProducts} />}
        </div>
    );
};

export default NewArrivals;
