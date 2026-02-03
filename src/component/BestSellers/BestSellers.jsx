import { useEffect, useState } from 'react';
import SectionSlider from '../SectionSlider/SectionSlider';
import useProducts from '../../hooks/useProducts';

const BestSellers = () => {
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

    const bestSellingProducts = [...products]
        .sort((a, b) => b.total_sells - a.total_sells)
        .slice(0, 15);

    return (
        <div className='mt-4 bg-white py-6'>
            <h2 className='text-lg md:text-xl pb-4 font-semibold'>Best Sellers</h2>

            {/* Render slider only after slight delay and data ready */}
            {showSlider && <SectionSlider products={bestSellingProducts} />}
        </div>
    );
};

export default BestSellers;
