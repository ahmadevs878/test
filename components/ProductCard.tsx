import React from 'react'
import { assets } from '@/assets/assets'
import Image, { StaticImageData } from 'next/image';
import { useAppContext } from '@/context/AppContext';

// Define the Product type
interface Product {
  _id: string;
  userId: string;
  name: string;
  description: string;
  price: number;
  offerPrice: number;
  image: string[];
  category: string;
  date: number;
  __v: number;
}

// Define the AppContext type
interface AppContextType {
  currency: string;
  router: {
    push: (path: string) => void;
    back: () => void;
    replace?: (path: string) => void;
  };
  // add other context properties if needed
}

// Define the component props
interface ProductCardProps {
  product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
  const { currency, router } = useAppContext() as AppContextType;

  const handleProductClick = () => {
    router.push(`/product/${product._id}`);
    window.scrollTo(0, 0);
  };

  const handleBuyNow = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation(); // Prevent triggering the parent onClick
    router.push(`/product/${product._id}`);
    window.scrollTo(0, 0);
  };

  return (
    <div
      onClick={handleProductClick}
      className="flex flex-col items-start gap-0.5 max-w-[200px] w-full cursor-pointer"
    >
      <div className="cursor-pointer group relative bg-gray-500/10 rounded-lg w-full h-52 flex items-center justify-center">
        <Image
          src={product.image[0]}
          alt={product.name}
          className="group-hover:scale-105 transition object-cover w-4/5 h-4/5 md:w-full md:h-full"
          width={800}
          height={800}
        />
        <button 
          className="absolute top-2 right-2 bg-white p-2 rounded-full shadow-md hover:scale-110 transition"
          onClick={(e) => {
            e.stopPropagation();
            // Add wishlist functionality here
            console.log('Added to wishlist:', product._id);
          }}
        >
          <Image
            className="h-3 w-3"
            src={assets.heart_icon}
            alt="heart_icon"
          />
        </button>
      </div>

      <p className="md:text-base font-medium pt-2 w-full truncate">{product.name}</p>
      <p className="w-full text-xs text-gray-500/70 max-sm:hidden truncate">{product.description}</p>
      <div className="flex items-center gap-2">
        <p className="text-xs">4.5</p>
        <div className="flex items-center gap-0.5">
          {Array.from({ length: 5 }).map((_, index: number) => (
            <Image
              key={index}
              className="h-3 w-3"
              src={
                index < Math.floor(4)
                  ? assets.star_icon
                  : assets.star_dull_icon
              }
              alt="star_icon"
            />
          ))}
        </div>
      </div>

      <div className="flex items-end justify-between w-full mt-1">
        <p className="text-base font-medium">
          {currency}
          {product.offerPrice}
        </p>
        <button 
          onClick={handleBuyNow}
          className="max-sm:hidden px-4 py-1.5 text-gray-500 border border-gray-500/20 rounded-full text-xs hover:bg-slate-50 hover:border-gray-500/40 transition"
        >
          Buy now
        </button>
      </div>
    </div>
  );
}

export default ProductCard;