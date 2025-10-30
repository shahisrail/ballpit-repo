"use client";
import { useState, useEffect } from "react";
import Header from "../components/Header";
import Tab1 from "./Tab1";
import Tab2 from "./Tab2";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useNewNotification } from "../contexts/NewNotificationProvider";
import { useAuth } from "../contexts/AuthProvider";

const PersonaPage = () => {
  const [activeTab, setActiveTab] = useState("tab1");
  const {status} = useSession()
  const router = useRouter()
  const {showNotification} = useNewNotification()
  const { user } = useAuth()
  const [isGuest, setIsGuest] = useState(false)

  useEffect(() => {
    if (user) {
      const isUserGuest = user.role === "0" || user.role === 0
      setIsGuest(isUserGuest)
      
      if (isUserGuest) {
        showNotification("AI Persona features are limited for guest accounts", 'info')
      }
    }
  }, [user, showNotification])

  if(status === 'unauthenticated') {
    showNotification("You are not signed in. Please sign in.", 'error')
    router.push('/auth/signin')
    return null
  }

  return (
    <>
      <Header text="AI Persona" />
      
      {isGuest && (
        <div className="mx-4 mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-800">
          <p className="text-sm font-medium">Limited AI Persona Access</p>
          <p className="text-xs">As a guest user, you can explore AI persona settings but cannot enable the feature</p>
        </div>
      )}
      
      <div className="w-full min-h-14 flex justify-between">
        <button
          className={`w-full ${
            activeTab === "tab1"
              ? "border-b-2 border-solid border-black"
              : "text-Grey-600"
          }`}
          onClick={() => setActiveTab("tab1")}
        >
          Settings
        </button>
        <button
          className={`w-full ml-1 ${
            activeTab === "tab2"
              ? "border-b-2 border-solid border-black"
              : "text-Grey-600"
          }`}
          onClick={() => setActiveTab("tab2")}
        >
          Test AI Persona
        </button>
      </div>
      <hr />
      {activeTab === "tab1" && <Tab1 />}
      {activeTab === "tab2" && <Tab2 />}
    </>
  );
};

export default PersonaPage;
