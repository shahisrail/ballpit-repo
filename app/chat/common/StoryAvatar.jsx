import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";

const StoryAvatar = ({
  imageUrl,
  steps,
  currentStep,
  imageClassName,
  onClick,
}) => {
  const [avatarType, setAvatarType] = useState('image')
  const [avatarSrc, setAvatarSrc] = useState('/assets/images/temp.jfif')

  useEffect(() => {
    const checkContentType = async () => {
      try {
        // const response = await fetch(`/api/avatar?id=${imageUrl}`, {
        const response = await fetch(imageUrl, {
          method: "GET",
        });
        const avatarData = await response.json()
        setAvatarType(avatarData.type)
        setAvatarSrc(avatarData.downloadURL)
      } catch (error) {
        console.error("Error checking content type:", error);
      }
    };
    checkContentType();
  }, [imageUrl]);

  currentStep = steps;

  // Size constants
  const size = 84;
  const avatarSize = 68;
  const outerPadding = 6;
  const progressGap = 8; // Increased gap between arcs

  // Calculate dimensions
  const radius = (size - outerPadding * 2) / 2;
  const center = size / 2;
  const strokeWidth = 2.5;

  // Arc calculation helper with debug
  const describeArc = (x, y, radius, startAngle, endAngle) => {
    const start = polarToCartesian(x, y, radius, endAngle);
    const end = polarToCartesian(x, y, radius, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";

    return [
      "M",
      start.x,
      start.y,
      "A",
      radius,
      radius,
      0,
      largeArcFlag,
      0,
      end.x,
      end.y,
    ].join(" ");
  };

  // Convert polar coordinates to Cartesian
  const polarToCartesian = (centerX, centerY, radius, angleInDegrees) => {
    const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
    return {
      x: centerX + radius * Math.cos(angleInRadians),
      y: centerY + radius * Math.sin(angleInRadians),
    };
  };

  return (
    <div
      onClick={onClick}
      className="relative"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="absolute top-0 left-0"
      >
        {Array.from({ length: steps }).map((_, index) => {
          const segmentAngle = 360 / steps;
          const gap = progressGap;
          const startAngle = segmentAngle * index + gap / 2;
          const endAngle = segmentAngle * (index + 1) - gap / 2;

          return (
            <path
              key={index}
              d={describeArc(center, center, radius, startAngle, endAngle)}
              fill="none"
              strokeWidth={strokeWidth}
              className={`transition-all duration-300 ${
                index < currentStep ? "stroke-Primary-500" : "stroke-gray-200"
              }`}
              strokeLinecap="round"
            />
          );
        })}
      </svg>

      <div
        className="absolute"
        style={{
          top: (size - avatarSize) / 2,
          left: (size - avatarSize) / 2,
          width: avatarSize,
          height: avatarSize,
        }}
      >
        {avatarType === 'image' ? <>
          <img
            src={avatarSrc}
            alt="Story Avatar"
            className={`rounded-full w-full h-full object-cover ${imageClassName}`}
          />
        </> : avatarType === 'video' ? <>
        <video
            src={avatarSrc}
            className={`rounded-full w-full h-full object-cover ${imageClassName}`}
            playsInline
            autoPlay
            muted
            loop
          />
        </> : <></>}
      </div>
    </div>
  );
};

StoryAvatar.propTypes = {
  imageUrl: PropTypes.string.isRequired,
  steps: PropTypes.number.isRequired,
  currentStep: PropTypes.number.isRequired,
};

export default StoryAvatar;
