import {api} from "@/src/lib/api"

export async function getPendingDrivers(){
    const response = await api.get("/api/admin/drivers/pending")
    return response.data.drivers
}
export async function getRejectedDrivers(){
    const response = await api.get("/api/admin/drivers/rejected")
    return response.data.drivers
}
export async function getApprovedDrivers(){
    const response = await api.get("/api/admin/drivers/approved")
    return response.data.drivers
}
export async function getDriverById(id:string){
  const response = await api.get(`/api/admin/drivers/${id}`);
    return response.data.driver
}
export async function updateDriverStatus(
  id:string,
  status:"approved" | "rejected",
    reason?: string

){
  const response = await api.patch(
    `/api/admin/drivers/${id}/status`,
    {
      status,
      reason,
    }
  )
  return response.data
}