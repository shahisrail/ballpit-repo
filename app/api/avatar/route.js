import userController from "@/app/controllers/userController";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { firestore } from "@/app/config/firebase";

export const GET = async (req) => {
  try {
    const url = new URL(req.url);
    const id = url.searchParams.get("id"); // e.g. "guest-19815" or "realUserId"
    const isAll = url.searchParams.get("all"); // optional, e.g. "?all=1"

    // If the ID starts with "guest-", fetch from demoUsers
    if (id && id.startsWith("guest-")) {
      // “all” param is irrelevant for demoUsers; just return single avatar
      const demoSnap = await getDoc(doc(firestore, "demoUsers", id));
      if (!demoSnap.exists()) {
        return new Response(JSON.stringify({ error: "User not found" }), {
          status: 404,
          headers: { "Content-Type": "application/json" },
        });
      }
      const demoData = demoSnap.data();
      // demoData.avatar is a single URL (we store a string)
      return new Response(JSON.stringify({ avatar: demoData.avatar }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Otherwise, proceed with the existing “photos/{id}” logic

    if (isAll === "1") {
      console.log(`Fetching all avatars for user with id: ${id}`);
      const photoRef = doc(firestore, "photos", id);
      const photoDoc = await getDoc(photoRef);
      if (!photoDoc.exists()) {
        return new Response(JSON.stringify({ error: "User not found" }), {
          status: 404,
          headers: { "Content-Type": "application/json" },
        });
      }
      const photoData = photoDoc.data();
      return new Response(
        JSON.stringify({ avatars: photoData.avatar, main: photoData.main }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }
      );
    } else if (id) {
      console.log(`Fetching main avatar for user with id: ${id}`);
      const photoRef = doc(firestore, "photos", id);
      const photoDoc = await getDoc(photoRef);
      if (!photoDoc.exists()) {
        return new Response(JSON.stringify({ error: "User not found" }), {
          status: 404,
          headers: { "Content-Type": "application/json" },
        });
      }
      const photoData = photoDoc.data();
      const mainAvatar = photoData.avatar[parseInt(photoData.main)];
      return new Response(JSON.stringify({ avatar: mainAvatar }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    // If no ID or invalid, return 400
    return new Response(JSON.stringify({ error: "ID is required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("Error fetching avatar:", e);
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};

export const PUT = async (req) => {
  try {
    const url = new URL(req.url);
    const id = url.searchParams.get("id"); // e.g. "guest-19815" or "realUserId"
    const body = await req.json();
    const { main } = body;

    if (!id) {
      return new Response(
        JSON.stringify({ error: "User ID is required" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }
    if (main === undefined || main === null) {
      return new Response(
        JSON.stringify({ error: "'main' field is required" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // If updating a guest user’s avatar, update demoUsers/{id}.avatar
    if (id.startsWith("guest-")) {
      const demoRef = doc(firestore, "demoUsers", id);
      const demoSnap = await getDoc(demoRef);
      if (!demoSnap.exists()) {
        return new Response(
          JSON.stringify({ error: "Demo user not found" }),
          {
            status: 404,
            headers: { "Content-Type": "application/json" },
          }
        );
      }
      // We assume demoUsers/{id}.avatar is a single string; “main” is irrelevant here,
      // but to mirror interface, we could store main index or skip entirely.
      // If you need to support multiple avatars for demoUsers, adjust accordingly.
      // For now, just return an error if someone tries to PUT “main” on a guest.
      return new Response(
        JSON.stringify({
          error: "Cannot update 'main' for a demo user's single avatar",
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Otherwise, update the “main” field in photos/{id}
    console.log("Updating main avatar for user:", id, "new main:", main);
    const photoRef = doc(firestore, "photos", id);
    const photoSnap = await getDoc(photoRef);
    if (!photoSnap.exists()) {
      return new Response(JSON.stringify({ error: "User not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }
    await updateDoc(photoRef, { main });

    return new Response(
      JSON.stringify({ message: "Main field updated successfully" }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error updating main avatar:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
