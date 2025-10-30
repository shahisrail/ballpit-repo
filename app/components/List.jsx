"use client";

import { useRouter } from "next/navigation";
import InterestTag from "./InterestTag";
import { useState, useEffect, useMemo } from "react";
import { database } from "../config/firebase";
import { ref as dataRef, onValue, off } from "firebase/database";
import { Spinner } from "./Spinner";
import Avatar from "./Avatar";

export default function List({ detail }) {
  const router = useRouter();

  // master interest list + its loading state
  const [interests, setInterests] = useState([]);
  const [interestsLoading, setInterestsLoading] = useState(true);

  // per-user online map + its loading state
  const [onlineMap, setOnlineMap] = useState({});
  const [onlineLoading, setOnlineLoading] = useState(true);

  // 1) fetch the master interest list once
  useEffect(() => {
    fetch("/api/interests")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load interests");
        return res.json();
      })
      .then((data) => setInterests(data))
      .catch(console.error)
      .finally(() => setInterestsLoading(false));
  }, []);

  // 2) subscribe to each user's `online/...` path whenever `detail` changes
  // … above imports and interest-fetching code …

  // 2) subscribe to each user's online status
  useEffect(() => {
    if (!detail || detail.length === 0) {
      setOnlineMap({});
      setOnlineLoading(false);
      return;
    }

    setOnlineLoading(true);

    // track our unsubscribe fns
    const unsubscribers = detail.map((item) => {
      const dbRef = dataRef(database, `online/${item.uid}`);

      const listener = (snap) => {
        setOnlineMap((prev) => ({
          ...prev,
          [item.uid]: snap.val(),
        }));
        // we can stop showing the spinner as soon as one update arrives
        setOnlineLoading(false);
      };

      onValue(dbRef, listener);

      // return cleanup
      return () => off(dbRef, "value", listener);
    });

    // fallback: if no events fire within 5s, hide spinner anyway
    const fallback = setTimeout(() => setOnlineLoading(false), 5000);

    return () => {
      unsubscribers.forEach((u) => u());
      clearTimeout(fallback);
    };
  }, [detail]); // <-- only `detail`, not `onlineLoading`

  // 3) memoize an id→interest map for O(1) lookup
  const interestMap = useMemo(
    () => Object.fromEntries(interests.map((i) => [i.id, i])),
    [interests]
  );

  // if either source is still loading, show spinner
  if (interestsLoading || onlineLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="overflow-y-auto space-y-4 max-h-[64vh] px-2">
      {(detail || []).map((item) => {
        const isOnline = Boolean(onlineMap[item.uid]);
        const age =
          item.birthday?.year &&
          new Date().getFullYear() - parseInt(item.birthday.year, 10);

        return (
          <div
            key={item.uid}
            className="relative flex flex-col rounded-3xl overflow-hidden cursor-pointer"
            onClick={() => router.push(`/detail/${item.uid}`)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && router.push(`/detail/${item.uid}`)}
          >
            <Avatar
              src={item.uid}
              alt={`${item.name}’s avatar`}
              className="w-full aspect-square object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900/25 to-transparent" />
            <div className="absolute bottom-0 left-0 w-full p-4">
              <span
                className={`inline-block px-2 py-1 text-xs font-medium text-white rounded-full ${isOnline ? "bg-emerald-600" : "bg-red-600"
                  }`}
                aria-label={isOnline ? "Online" : "Offline"}
              >
                {isOnline ? "Online" : "Offline"}
              </span>

              <h3 className="mt-2 text-xl font-semibold text-white">
                {item.name}
                {age ? ` — ${age}` : ""}
              </h3>

              <div className="flex flex-wrap gap-2 mt-2">
                {item.interests.map((intId) => {
                  const tag = interestMap[intId];
                  return tag ? (
                    <InterestTag
                      key={intId}
                      emoji={tag.emoji}
                      label={tag.name}
                    />
                  ) : null;
                })}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
