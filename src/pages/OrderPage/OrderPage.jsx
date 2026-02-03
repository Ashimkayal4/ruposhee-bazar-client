import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useLocation, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import useAxiosSecure from "../../hooks/useAxiosSecure";
import toast from "react-hot-toast";

const OrderPage = () => {
    const { register, handleSubmit, watch, formState: { errors } } = useForm({
        defaultValues: {
            deliveryArea: "Outside Dhaka",
        },
    });

    const location = useLocation();
    const { user } = useAuth();
    const productInfo = location?.state;
    const { product, quantity } = productInfo;
    const [deliveryCharge, setDeliveryCharge] = useState(80); // default for Inside Dhaka
    const [totalAmount, setTotalAmount] = useState(0);
    const discount = parseInt((product?.price * product?.discount) / 100 * quantity);
    const axiosSecure = useAxiosSecure();
    const navigate = useNavigate();

    const deliveryArea = watch("deliveryArea");

    useEffect(() => {
        let charge = 0;
        if (deliveryArea === "Inside Dhaka") charge = 80;
        else if (deliveryArea === "Outside Dhaka") charge = 120;

        setDeliveryCharge(charge);
        setTotalAmount((product?.price * quantity + charge) - discount);
    }, [deliveryArea, product, quantity, discount]);

    const onSubmit = (data) => {
        const orderInfo = {
            customerName: data?.fullName,
            customerEmail: user?.email,
            customerPhone: data?.mobileNumber,
            address: data?.fullAddress,
            deliveryArea: data?.deliveryArea,
            quantity: quantity,
            deliveryCharge: deliveryCharge,
            discountAmount: discount,
            totalPayableAmount: totalAmount,
            product: product,
            status: "New",
            paymentMethod: "Cash on delivery",
            orderDate: new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka" })
        };

        axiosSecure.post('/orders', orderInfo)
            .then(res => {
                if (res?.data?.insertedId) {
                    toast.success("Order successfully completed!");
                    navigate('/order-confirmation', { state: orderInfo });
                }
            })
            .catch(err => {
                toast.error("Something went wrong! Try again.");
                console.log(err);
            });
    };

    const validateBangladeshiPhoneNumber = (value) => {
        const phoneRegex = /^01[3-9]\d{8}$/;
        return phoneRegex.test(value) || "Invalid phone number";
    };

    return (
        <div className="container flex flex-col lg:flex-row justify-between mx-auto my-6 gap-6">
            <div className="order-form w-full lg:w-1/2 p-4 bg-white border border-gray-300 rounded">
                <h2 className="text-xl md:text-2xl font-semibold text-center mb-4">এখনই অর্ডার করুন</h2>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 font-medium">
                    <div>
                        <label className="block text-sm font-medium mb-2">নাম : </label>
                        <input
                            {...register("fullName", { required: "আপনার পূর্ণ নাম লিখুন" })}
                            className="w-full p-2 border border-gray-300 rounded"
                            placeholder="আপনার পূর্ণ নাম লিখুন"
                        />
                        {errors.fullName && <p className="text-red-500 text-sm mt-1">{errors.fullName.message}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-2">মোবাইল নম্বর :</label>
                        <input
                            {...register("mobileNumber", {
                                required: "মোবাইল নম্বর",
                                validate: validateBangladeshiPhoneNumber
                            })}
                            className="w-full p-2 border border-gray-300 rounded"
                            placeholder="01xxxxxxxxx"
                        />
                        {errors.mobileNumber && <p className="text-red-500 text-sm mt-1">{errors.mobileNumber.message}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-2">ডেলিভারি এলাকা : </label>
                        <div className="flex flex-col text-start">
                            <label className="border border-gray-300 p-2 w-full text-sm flex items-center gap-1">
                                <input
                                    {...register("deliveryArea", { required: "Please select a delivery area" })}
                                    type="radio"
                                    value="Inside Dhaka"
                                />
                                <span>ঢাকার মধ্যে</span>
                            </label>
                            <label className="border border-t-0 w-full border-gray-300 p-2 text-sm flex items-center gap-1">
                                <input
                                    {...register("deliveryArea", { required: "Please select a delivery area" })}
                                    type="radio"
                                    value="Outside Dhaka"
                                />
                                <span>ঢাকার বাইরে</span>
                            </label>
                        </div>
                        {errors.deliveryArea && <p className="text-red-500 text-sm mt-1">{errors.deliveryArea.message}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-2">সম্পূর্ণ ঠিকানা : </label>
                        <input
                            {...register("fullAddress", { required: "সম্পূর্ণ ঠিকানা" })}
                            className="w-full p-2 border border-gray-300 rounded"
                            placeholder="জেলা , থানা , গ্রাম"
                        />
                        {errors.fullAddress && <p className="text-red-500 text-sm mt-1">{errors.fullAddress.message}</p>}
                    </div>
                    <button type="submit" className="w-full cursor-pointer bg-yellow-900 text-gray-100 p-2 rounded">অর্ডার জমা দিন</button>
                </form>
            </div>

            <div className="order-summary w-full lg:w-1/2 p-4 bg-white border border-gray-300 rounded h-max font-medium">
                <div className="overflow-x-auto">
                    <table className="table">
                        <thead>
                            <tr className="border-gray-300">
                                <th>পণ্য</th>
                                <th>পরিমাণ</th>
                                <th className="text-end">মূল্য</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr className="border-gray-300">
                                <td>
                                    <img className="h-10 w-10 object-center object-cover" src={product?.images[0]} alt="" />
                                    <span className="text-xs md:text-sm">{product?.title}</span>
                                </td>
                                <td>{quantity}</td>
                                <td className="text-end">{totalAmount-deliveryCharge}</td>
                            </tr>
                            {/* <tr className="border-gray-300">
                                <td>Product price</td>
                                <td></td>
                                <td className="text-end">{product?.price * quantity}Tk</td>
                            </tr> */}
                            <tr className="border-gray-300">
                                <td>ডেলিভারি চার্জ</td>
                                <td></td>
                                <td className="text-end">{deliveryCharge}</td>
                            </tr>
                            {/* <tr className="border-gray-300">
                                <td>Discount</td>
                                <td></td>
                                <td className="text-end">{discount}Tk</td>
                            </tr> */}
                            <tr className="border-gray-300">
                                <td>মোট টাকা</td>
                                <td></td>
                                <td className="text-end">{totalAmount}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default OrderPage;
