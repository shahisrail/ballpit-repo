"use client";
import * as React from "react";
import { NotificationTabs } from "./NotificationTabs";
import Header from "../components/Header";

export default function NotificationsView() {
  return (
    <div className="flex flex-col mb-36 w-full bg-white max-w-full">
      <Header text="Notifications" />
      <NotificationTabs />
    </div>
  );
}
