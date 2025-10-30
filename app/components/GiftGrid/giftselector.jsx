import { useRouter } from "next/navigation";
import { useAuth } from "@/app/contexts/AuthProvider";
import { useSession } from "next-auth/react";

export default function PhotoUploadBox({ photo, index, modifyGifts, setLoading }) {
  const { user, updateUser } = useAuth();
  const { data: session } = useSession();

  const router = useRouter();

  const deleteGift = async (filteredUserGifts) => {
    try {
      const response = await fetch(`/api/users?id=${session.user.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          gift: filteredUserGifts, // Ensure this matches the backend's expected structure
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update user's gifts");
      }
      setLoading(false);
      const updatedUser = await response.json(); 
      if (updateUser) {
        updateUser({
          gift: updatedUser.gift, // Update the `gift` field in the local state
        });
      }
    } catch (error) {
      console.error("Error updating user gifts:", error.message); // Log any errors
    }
  };

  return (
    <div
      className="relative aspect-square rounded-2xl group" // Removed `overflow-hidden`
    >
      {photo ? (
        <>
          <div className="flex flex-col relative w-full h-full overflow-hidden rounded-2xl pl-5">
            {" "}
            {/* Added a wrapper with overflow-hidden */}
            <img
              src={photo.avatar}
              alt="Uploaded photo"
              className="w-full h-full object-cover cursor-pointer scale-[0.6]  "
            />
            <p className="text-[17px] -mt-10">{photo.name}</p>
            <div className="flex mt-1 item-center">
              <img
                className="h-5 sm:h-6"
                alt="coin"
                src="/assets/images/coin_small.png"
              />
              <p className="text-Primary-500 text-lg sm:text-lg ml-2">
                {photo.cost}
              </p>
            </div>
          </div>
          <button
            onClick={async (e) => {
              e.stopPropagation(); // Prevent the click from triggering `onSetMain`
              setLoading(true);
              // Filter out the deleted photo from the current user's gift array
              let filteredUserGifts = (user?.gift || []).filter(
                (gift) => gift.id !== photo.id
              );
              // Update the backend and immediately update the UI using updateUser
              await deleteGift(filteredUserGifts);
              modifyGifts(photo.id);

            }}
            className="absolute -top-2 -right-2 w-10 h-10 border-[5px] border-white bg-black rounded-full flex items-center justify-center text-white"
          >
            ×
          </button>
        </>
      ) : (
        <label className="w-full h-full flex items-center justify-center bg-white border border-[#cfcccc] rounded-[15px] cursor-pointer">
          <input
            onClick={() => {
              sessionStorage.setItem("no", index);
              router.push("/gift/likes");
            }}
            className="hidden"
          />
          <div className="flex w-14 h-14 justify-center items-center gap-[10px] bg-gray-100 rounded-full">
            <img
              src={"/assets/svgs/refund_deactive.svg"}
              alt="Toggle visibility"
            />
          </div>
        </label>
      )}
    </div>
  );
}