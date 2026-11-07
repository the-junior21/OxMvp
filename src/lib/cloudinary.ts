export async function uploadImage(file: File): Promise<string> {
  const data = new FormData();

  data.append("file", file);
  data.append("upload_preset", "ox_driver_uploads");

  const response = await fetch(
    "https://api.cloudinary.com/v1_1/wyo1emtr/image/upload",
    {
      method: "POST",
      body: data,
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error?.message || "Image upload failed");
  }

  return result.secure_url;
}