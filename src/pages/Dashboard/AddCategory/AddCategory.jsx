import { useForm } from "react-hook-form";
import { useState } from "react";
import toast from "react-hot-toast";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import useAxiosPublic from "../../../hooks/useAxiosPublic";
import useAuth from "../../../hooks/useAuth";
import { useNavigate } from "react-router-dom";

const imageHostingKey = import.meta.env.VITE_image_hosting_key;
const imageHostingApi = `https://api.imgbb.com/1/upload?key=${imageHostingKey}`;

const AddCategory = () => {
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm();

    const [loading, setLoading] = useState(false);

    const { user } = useAuth();
    const navigate = useNavigate();
    const axiosPublic = useAxiosPublic();
    const axiosSecure = useAxiosSecure();

    const onSubmit = async (data) => {
        setLoading(true);
        try {
            const imageFile1 = { image: data.image1[0] };

            const res1 = await axiosPublic.post(imageHostingApi, imageFile1, {
                headers: { "content-type": "multipart/form-data" },
            });

            if (!res1?.data?.success) {
                throw new Error("Image upload failed");
            }

            const imageUrl1 = res1.data.data.display_url;

            const category = {
                name: data.categoryName,
                image: imageUrl1,
            };

            const res = await axiosSecure.post("/categories", category);

            if (res?.data?.insertedId) {
                toast.success("Category added successfully!");
                navigate("/dashboard/manage-category");
            } else {
                throw new Error("Failed to add category");
            }
        } catch (err) {
            console.error("Submission Error:", err);
            toast.error(err.message || "Something went wrong!");
        } finally {
            console.log("Reached finally block. Resetting loading state.");
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto w-full p-4 bg-white rounded font-medium shadow-md">
            <h2 className="text-xl font-semibold mb-4 text-center text-gray-800">Add New Category</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-4">

                {/* Category Name */}
                <div>
                    <label className="label text-gray-900">Category Name</label>
                    <input
                        type="text"
                        {...register("categoryName", { required: "Category name is required" })}
                        className="input input-bordered w-full"
                        placeholder="Enter the category name"
                    />
                    {errors.categoryName && (
                        <p className="text-red-500 text-sm mt-1">{errors.categoryName.message}</p>
                    )}
                </div>

                {/* Image Upload */}
                <div>
                    <label className="label text-gray-900">Image</label>
                    <input
                        type="file"
                        {...register("image1", {
                            required: "Image is required",
                            validate: {
                                fileType: (value) =>
                                    value[0]?.type.startsWith("image/") || "Only image files are allowed",
                                fileSize: (value) =>
                                    value[0]?.size < 1024 * 1024 || "Image must be less than 1MB",
                            },
                        })}
                        className="file-input file-input-bordered w-full"
                        accept="image/*"
                    />
                    {errors.image1 && (
                        <p className="text-red-500 text-sm mt-1">{errors.image1.message}</p>
                    )}
                </div>

                {/* Submit Button */}
                <div className="md:col-span-2 text-right">
                    <button
                        type="submit"
                        className={`btn w-full ${loading ? 'bg-yellow-700' : 'bg-yellow-900'} text-white`}
                        disabled={loading}
                    >
                        {loading ? "Adding..." : "Add Category"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AddCategory;
