"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Modal from "@/app/components/Modal";
import { useSession } from "next-auth/react";

function SetAccount9() {
  const router = useRouter();
  const [locationEnabled, setLocationEnabled] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [location, setLocation] = useState({});
  const [show, setshow] = useState(false);

  const onClose = () => {
    setshow(false);
  };

  const { data: session } = useSession()
  const register = async () => {

    const response = await fetch(`/api/users?id=${session.user.id}`, {
      method: "POST",
      headers: {
        'Content-Type': "application/json",
      },
      body: JSON.stringify({
        birthday: JSON.parse(sessionStorage.getItem("birthday")),
        description: sessionStorage.getItem("description"),
        hope: sessionStorage.getItem("hope"),
        interests: JSON.parse(sessionStorage.getItem("interests")),
        name: sessionStorage.getItem("name"),
        role: sessionStorage.getItem("role"),
        gift: [],
        gender: sessionStorage.getItem("gender"),
        interested: sessionStorage.getItem("interested"),
        location,
        notificationstate: notificationsEnabled
      })
    });
    if (!response.ok) {
      throw new Error('Network response was not ok');
    }
    sessionStorage.clear();
    router.push("/profile")
  }

  const reverseGeocodeWithoutKey = async (latitude, longitude) => {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`;

    try {
      const response = await fetch(url);
      const data = await response.json();

      if (data && data.address) {
        const city = data.address.city || data.address.town || data.address.village;
        const state = data.address.state;
        const country = data.address.country;

        return { city, state, country };
      } else {
        console.error("Unable to reverse geocode the coordinates.");
        return null;
      }
    } catch (error) {
      console.error("Error during reverse geocoding:", error);
      return null;
    }
  };

  const getLocation = async () => {
    if (locationEnabled) {
      setLocationEnabled(false);
      setLocation({}); // Clear location
    } else {
      setLocationEnabled(true);
      try {
        if ("geolocation" in navigator) {
          navigator.geolocation.getCurrentPosition(
            async (position) => {

              const latitude = position.coords.latitude;
              const longitude = position.coords.longitude;

              // Get human-readable location using reverse geocoding
              const location = await reverseGeocodeWithoutKey(latitude, longitude);
              setLocation(location);
            },
            (error) => {
              console.error("Error getting location:", error.message);
            }
          );
        } else {
          console.log("Geolocation is not supported by this browser.");
        }
      } catch (error) {
        console.error("Error fetching location:", error);
      }
    }
  };

  const handleNotificationToggle = async () => {
    if (notificationsEnabled) {
      // Disable notifications
      setNotificationsEnabled(false);
    } else {
      if ("Notification" in window && Notification.permission !== "granted") {
        const permission = await Notification.requestPermission();
        if (permission === "granted") {
          setNotificationsEnabled(true);

          // Example notification
          new Notification("Notifications enabled!", {
            body: "❤️You will now receive updates from Ballpitt",
          });
        } else if (permission === "denied") {
          console.log("Notifications denied.");
        } else {
          console.log("Notification permission not decided yet.");
        }
      } else if (Notification.permission === "granted") {
        setNotificationsEnabled(true);
      } else {
        console.error("Notifications are not supported by this browser.");
      }
    }
  };

  return (
    <div>
      <h1>Enable Permissions</h1>
      <p className="text-gray-600">
        To enhance your experience, please enable location & notification
        permissions. We don’t use your location to track you. it's solely for
        improving in-app matching.
      </p>

      <div className="space-y-4 flex flex-col flex-grow">
        <div className="space-y-4">
          {/* Location */}
          <div className="p-4 flex justify-between items-center border-[1.5px] border-[#dfdfe2] [border-top-left-radius:14.45px] [border-top-right-radius:14.45px]">
            <div className="w-[60%]">
              <h3 className="font-semibold mb-1 text-[20px] ">Location</h3>
              <i className="text-gray-600  text-[16px]">
                We will not track you with your location data.
              </i>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={locationEnabled}
                onChange={getLocation}
              />
              <div
                className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer 
                            peer-checked:after:translate-x-full peer-checked:after:border-white 
                            after:content-[''] after:absolute after:top-[2px] after:left-[2px] 
                            after:bg-white after:border-gray-300 after:border after:rounded-full 
                            after:h-5 after:w-5 after:transition-all peer-checked:bg-[#65c466]"
              ></div>
            </label>
          </div>

          {/* Notifications */}
          <div
            className="p-4 mt-[-1px] flex justify-between items-center border-[1.5px] border-[#dfdfe2] [border-bottom-left-radius:14.45px] [border-bottom-right-radius:14.45px]"
            style={{ marginTop: "-1px" }}
          >
            <div className="w-[60%]">
              <h3 className="font-semibold mb-1 text-[20px] ">Notifications</h3>
              <i className="text-gray-600  text-[16px]">
                Receive timely updates and important alerts
              </i>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={notificationsEnabled}
                onChange={handleNotificationToggle}
              />
              <div
                className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer 
                            peer-checked:after:translate-x-full peer-checked:after:border-white 
                            after:content-[''] after:absolute after:top-[2px] after:left-[2px] 
                            after:bg-white after:border-gray-300 after:border after:rounded-full 
                            after:h-5 after:w-5 after:transition-all peer-checked:bg-[#65c466]"
              ></div>
            </label>
          </div>
        </div>
      </div>

      <button
        onClick={() => setshow(true)}
        className={`absolute bottom-[1.5rem] w-[87%] py-3 px-4 mt-[5%] rounded-full text-white font-medium flex items-end justify-center
              ${locationEnabled || notificationsEnabled
            ? "bg-Primary-500 hover:bg-Primary-500 hover:opacity-90"
            : "bg-Primary-500 opacity-70 cursor-not-allowed"
          }`}
        disabled={!(locationEnabled || notificationsEnabled)}
      >
        Continue
      </button>
      <Modal
        isOpen={show}
        overlayClassName="animate-slideUp"
        noCloseButton={true}
        className="rounded-t-[32px]"
        onClose={onClose}
      >
        <div className="flex flex-col px-6 pt-8 max-w-[600px]">
          <div className="flex flex-col justify-center items-center py-1 w-20 min-h-[80px] rounded-[999px]">
            <img
              loading="lazy"
              src="/assets/svgs/blue_love2.svg"
              alt="Purchase success checkmark"
              className="object-contain w-full aspect-square"
            />
          </div>
          <div className="flex flex-col mt-6 w-full">
            <h1 className="text-[32px]">Welcome to your account</h1>
            <p className="text-gray-600">
              {" "}
              Welcome to Ballpitt!. Join our lively community to share
              stories and grow together!
            </p>
          </div>
          <button
            className="gap-2.5 self-stretch px-6 mt-6 w-full text-base font-medium tracking-normal leading-none text-white whitespace-nowrap bg-indigo-600 rounded-full min-h-[64px]"
            aria-label="Close purchase success window"
            onClick={() => register()}
          >
            Continue
          </button>
        </div>
      </Modal>
    </div>
  );
}

export default SetAccount9;
