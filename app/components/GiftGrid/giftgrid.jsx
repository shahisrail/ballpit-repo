import { useState } from 'react';
import GiftSelector from './giftselector';

export default function GiftGrid({ photos, setPhotos, setLoading }) {
    const modifyGiftState = (giftId) => {

        setPhotos((prev) =>
            prev.map((gift) => {
                // If the gift is null, keep it as null
                if (gift === null) return null;

                // If the gift's id matches the giftId, replace it with null
                if (gift.id === giftId) return null;

                // Otherwise, keep the gift as it is
                return gift;
            })
        );
    };

    return (
        <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 6 }).map((_, index) => (
                <GiftSelector
                    key={index}
                    photo={photos[index]}
                    index={index}
                    modifyGifts={modifyGiftState}
                    setLoading={setLoading}
                />
            ))}
        </div>
    );
}