'use client';
import React, { useEffect, useState } from "react";
import { assets, orderDummyData } from "@/assets/assets";
import Image from "next/image";
import { useAppContext } from "@/context/AppContext";
import Footer from "@/components/seller/Footer";
import Loading from "@/components/Loading";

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

// Define the Order Item type
interface OrderItem {
  product: Product;
  quantity: number;
  _id: string;
}

// Define the Address type
interface Address {
  fullName: string;
  area: string;
  city: string;
  state: string;
  phoneNumber: string;
}

// Define the Order type
interface Order {
  _id: string;
  userId: string;
  items: OrderItem[];
  amount: number;
  address: Address;
  date: number;
  status: string;
  paymentMethod?: string;
  __v: number;
}

const Orders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [currency, setCurrency] = useState<string>('$'); // Default currency
  
  // Get currency from context only on client side
  const context = useAppContext();
  const appCurrency = context?.currency;

  const fetchSellerOrders = async () => {
    setOrders(orderDummyData as Order[]);
    setLoading(false);
  };

  useEffect(() => {
    // Set currency from context when available
    if (appCurrency) {
      setCurrency(appCurrency);
    }
    fetchSellerOrders();
  }, [appCurrency]);

  // Check if router is the issue - we're not using router in this component
  // The error might be coming from the context itself
  if (typeof window === 'undefined') {
    // During SSR, return a loading state or null
    return <Loading />;
  }

  return (
    <div className="flex-1 h-screen overflow-scroll flex flex-col justify-between text-sm">
      {loading ? (
        <Loading />
      ) : (
        <div className="md:p-10 p-4 space-y-5">
          <h2 className="text-lg font-medium">Orders</h2>
          <div className="max-w-4xl rounded-md">
            {orders.map((order: Order, index: number) => (
              <div
                key={index}
                className="flex flex-col md:flex-row gap-5 justify-between p-5 border-t border-gray-300"
              >
                <div className="flex-1 flex gap-5 max-w-80">
                  <Image
                    className="max-w-16 max-h-16 object-cover"
                    src={assets.box_icon}
                    alt="box_icon"
                  />
                  <p className="flex flex-col gap-3">
                    <span className="font-medium">
                      {order.items
                        .map(
                          (item: OrderItem) =>
                            `${item.product.name} x ${item.quantity}`
                        )
                        .join(", ")}
                    </span>
                    <span>Items: {order.items.length}</span>
                  </p>
                </div>
                <div>
                  <p>
                    <span className="font-medium">
                      {order.address.fullName}
                    </span>
                    <br />
                    <span>{order.address.area}</span>
                    <br />
                    <span>{`${order.address.city}, ${order.address.state}`}</span>
                    <br />
                    <span>{order.address.phoneNumber}</span>
                  </p>
                </div>
                <p className="font-medium my-auto">
                  {currency}
                  {order.amount}
                </p>
                <div>
                  <p className="flex flex-col">
                    <span>Method: COD</span>
                    <span>Date: {new Date(order.date).toLocaleDateString()}</span>
                    <span>Payment: Pending</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      <Footer />
    </div>
  );
};

export default Orders