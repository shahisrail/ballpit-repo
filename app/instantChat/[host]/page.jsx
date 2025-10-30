// app/instantChat/[host]/page.jsx
'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Spinner } from '@/app/components/Spinner';

const generateGuestId = () =>
    Math.floor(10000 + Math.random() * 90000).toString();

export default function InstantChatEntry() {
    const { host } = useParams();   // the creator’s UID
    const router = useRouter();
    const [loading, setLoading] = useState(true);

    const hasRun = useRef(false);

    useEffect(() => {
        if (!host) return;
        if (
            !host ||
            hasRun.current ||
            host.startsWith('guest-')
        ) return;

        hasRun.current = true;

        const setupDemo = async () => {
            try {
                // 1️⃣ Fetch user details
                const resUser = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/users?id=${host}`);
                if (!resUser.ok) throw new Error('Could not fetch user');
                const user = await resUser.json();

                // 2️⃣ Fetch avatar for that user
                const resAvatar = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/avatar?id=${host}`);
                const { avatar } = await resAvatar.json();
                const avatarURL = avatar?.downloadURL || '/defaults/guest.svg';

                // 3️⃣ Generate demoId
                const guestId = generateGuestId();
                const demoId = `guest-${guestId}`;

                // 4️⃣ Create the demo user, passing in fetched avatar
                await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/demo/users?id=${demoId}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    cache: 'no-store',
                    body: JSON.stringify({
                        name: user.name,
                        demoId: `Guest ${guestId}`,
                        avatar: avatarURL,
                        creatorId: host,
                        personaSetting: user.personaSetting,
                    }),
                });

                // 5️⃣ Redirect into the new chat room
                router.push(`/instantChat/${host}/${demoId}`);
            } catch (err) {
                console.error('Error setting up demo chat:', err);
                setLoading(false);
            }
        };

        setupDemo();
    }, [host, router]);

    return (
        <div className="flex items-center justify-center h-full">
            {loading
                ? Spinner
                : <p className="text-red-600">Could not create demo chat.</p>}
        </div>
    );
}
