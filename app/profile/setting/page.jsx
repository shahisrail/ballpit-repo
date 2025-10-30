"use client";
import * as React from "react";
import Header from "@/app/components/Header";
import MenuBar from "../../components/MenuBar";
import ProfileSetting from "./profilesetting";
import AdvancedProfileSetting from "./advancedsetting";
import { useAuth } from "@/app/contexts/AuthProvider";


export default function ProfileSettings() {
  const tabs = [
    { id: 'basic', label: 'Basic', isActive: true },
    { id: 'advanced', label: 'Advanced', isActive: false }
  ];
  const { user } = useAuth();
  const [activeTab, setActiveTab] = React.useState(sessionStorage.getItem("profilesetting_tab"));
  return (
    <div className="flex flex-col h-full">
      <Header text="Profile Settings" className="flex flex-col flex-shrink-0" routing="/profile" />
      {user && user.role == 1 ? (
        <>
          <nav className="flex gap-2 px-4 w-full text-base font-medium tracking-normal leading-none text-center whitespace-nowrap bg-white border-b border-zinc-200 min-h-[56px]">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                role="tab"
                tabIndex={0}
                className={`flex-1 shrink self-stretch h-full ${activeTab == tab.id
                  ? 'border-b-2 border-black text-zinc-950'
                  : 'text-zinc-400'
                  }`}
                onClick={() => { sessionStorage.setItem("profilesetting_tab", tab.id); setActiveTab(tab.id) }}
              >
                {tab.label}
              </button>
            ))}
          </nav>
          {
            activeTab === 'basic' ? <ProfileSetting /> : <AdvancedProfileSetting />
          }
        </>
      ) : (
        <ProfileSetting />
      )}
      <div className="flex-shrink-0">
        <MenuBar />
      </div>
    </div>
  );
}
