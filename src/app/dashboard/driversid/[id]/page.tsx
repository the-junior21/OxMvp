"use client";
import {Driver} from "@/src/types/driver"
import { useEffect, useState } from "react";
import { useParams,useRouter } from "next/navigation";
import { getDriverById,updateDriverStatus } from "@/src/services/adminService";

export default function DriverDetails() {
  const { id } = useParams();

  const [driver, setDriver] = useState<Driver | null>(null);
  const [loading, setLoading] = useState(true);
    const router = useRouter()


  useEffect(() => {
    async function fetchDriver() {
      try {
        const data = await getDriverById(id as string);
        setDriver(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    fetchDriver();
  }, [id]);

  if (loading) return <h1>Loading...</h1>;
  if (!driver) return <h1>Driver not found</h1>;
        const handleStatus = async(
      status:"approved" | "rejected"
    ) =>{
      try{
        await updateDriverStatus(driver._id,status)
        router.push("/dashboard")
      }catch(err){
        console.error(err)
    }
    }

  return (
    <div>
      <h1>
        {driver.firstName} {driver.lastName}
      </h1>

      <p>{driver.vehicleBrand}</p>

      <p>{driver.vehicleModel}</p>
      <div className="flex gap-4 mt-8">

    <button
        onClick={() => handleStatus("rejected")}
        className="bg-red-500 text-white px-6 py-3 rounded-lg"
    >
        Reject
    </button>

    <button
        onClick={() => handleStatus("approved")}
        className="bg-green-600 text-white px-6 py-3 rounded-lg"
    >
        Approve
    </button>

</div>
    </div>
  );
}