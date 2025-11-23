
import React from 'react';

export const BrainIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-[--color-primary]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.874 15.396c.264.493.55.97.863 1.422.312.452.64.882.984 1.29.345.408.703.793 1.076 1.155.373.362.755.698 1.146.994.39.296.79.553 1.2.774.409.22.827.404 1.25.55.424.146.855.255 1.29.327.435.072.873.109 1.312.109s.877-.037 1.312-.109c.435-.072.866-.18 1.29-.327.423-.146.841-.33 1.25-.55.41-.22.81-.478 1.2-.774.39-.296.773-.632 1.146-.994.373-.362.73-.747 1.076-1.155.344-.408.672-.838.984-1.29.313-.452.6-.929.863-1.422" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a8.94 8.94 0 005.126-1.604M12 21a8.94 8.94 0 01-5.126-1.604m10.252 0c.264-.493.55-.97.863-1.422.312-.452.64-.882.984-1.29.345-.408.703-.793 1.076-1.155.373-.362.755-.698 1.146-.994.39-.296.79-.553 1.2-.774" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.874 15.396c-.264-.493-.55-.97-.863-1.422A12.01 12.01 0 012 12c0-3.09 1.16-5.89 3.07-8.007" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M21.07 3.993A11.954 11.954 0 0017.126 2.396 8.94 8.94 0 0012 3a8.94 8.94 0 00-5.126-.604c-1.56.24-3.004.88-4.226 1.838M12 3v2.859" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9.079V12m0 3.321V12m0-2.921a2.5 2.5 0 100 5.842 2.5 2.5 0 000-5.842z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 12H9.079M14.921 12H12" />
    </svg>
);


export const MagicWandIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v1.046a1 1 0 01-1.333.949l-.8-2.4a1 1 0 01.433-1.25zM4.9 8.046A1 1 0 014 9H3a1 1 0 01-.95-1.333l2.4-.8a1 1 0 011.25.433zM12.7 18.954a1 1 0 01-1.4 0l-2.4-4.8a1 1 0 011.8-1.8l.6.6a1 1 0 001.4 0l.6-.6a1 1 0 011.8 1.8l-2.4 4.8zM18.954 11.3a1 1 0 01-1.25-.433l-.8-2.4a1 1 0 01.95-1.333H18a1 1 0 011 1v1.046a1 1 0 01-.046.3zM10 3a1 1 0 011 1v.046a1 1 0 01-2 0V4a1 1 0 011-1z" clipRule="evenodd" />
    </svg>
);

export const TrashIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
);

export const FocusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
        <circle cx="12" cy="12" r="6" stroke="currentColor" strokeWidth="2" />
        <circle cx="12" cy="12" r="2" fill="currentColor" />
    </svg>
);

export const SubtaskEditIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" />
    </svg>
);

export const XIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);

export const PencilIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
        <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
        <path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" />
    </svg>
);

export const WalletIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
    </svg>
);

export const FlameIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7.C14 5 16.09 5.777 17.657 7.343A8 8 0 0117.657 18.657z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 16.121A5 5 0 0012.014 13m2.828-2.828A5 5 0 0013 12.014m-2.828 2.828l.014.014" />
    </svg>
);


export const FoodIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 7.5l.223-.223a.75.75 0 011.06 0l.707.707a.75.75 0 001.06 0l.707-.707a.75.75 0 011.06 0l.707.707a.75.75 0 001.06 0l.707-.707a.75.75 0 011.06 0l.223.223m-1.121 1.121a.75.75 0 00-1.06 0l-.707.707a.75.75 0 01-1.06 0l-.707-.707a.75.75 0 00-1.06 0l-.707.707a.75.75 0 01-1.06 0l-.707-.707a.75.75 0 00-1.06 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 9.75v10.125a2.25 2.25 0 002.25 2.25h10.5a2.25 2.25 0 002.25-2.25V9.75" />
    </svg>
);

export const HomeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955a.75.75 0 011.06 0l8.955 8.955M3 10.5v.75A2.25 2.25 0 005.25 13.5h13.5A2.25 2.25 0 0021 11.25v-.75M3 10.5h18" />
    </svg>
);

export const ClothesIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.658-.463 1.243-1.117 1.243H4.557c-.654 0-1.187-.585-1.117-1.243l1.263-12a1.875 1.875 0 011.85-1.503h11.34c.857 0 1.625.545 1.85 1.503z" />
    </svg>
);

export const EntertainmentIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 20.25h12m-7.5-3.75v3.75m-3.75-3.75v3.75m-3.75-3.75h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v9.75A2.25 2.25 0 004.5 16.5z" />
    </svg>
);

export const GiftIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 11.25v8.25a2.25 2.25 0 01-2.25 2.25H5.25a2.25 2.25 0 01-2.25-2.25v-8.25M12 4.875A2.625 2.625 0 1014.625 2.25 2.625 2.625 0 0012 4.875zM12 4.875v16.5" />
    </svg>
);

export const TagIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 6h.008v.008H6V6z" />
    </svg>
);

export const DocumentTextIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
    </svg>
);

export const GripVerticalIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-8-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C3.536 4.019 7.252 5.223 12 6c4.748-.777 8.464-1.98 11.379-2.659.782-.182 1.172.879 1.172 1.758 0 .879 0 1.414-.543 2.141l-1.257 1.677c-1.172 1.562-3.212 2.253-5.152 1.748L12 6z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 5.25h.008v.008H7.5V5.25zm0 4.5h.008v.008H7.5V9.75zm0 4.5h.008v.008H7.5v-.008zm0 4.5h.008v.008H7.5v-.008zm9-13.5h.008v.008H16.5V5.25zm0 4.5h.008v.008H16.5V9.75zm0 4.5h.008v.008H16.5v-.008zm0 4.5h.008v.008H16.5v-.008z" />
    </svg>
);

export const CheckIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
    </svg>
);

export const TomatoIcon = ({ className = "h-5 w-5", filled = false }: { className?: string; filled?: boolean }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={filled ? 0 : 2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 2C6.48 2 2 6.03 2 11c0 2.8 1.42 5.3 3.65 6.95.35.26.46.74.26 1.15C5.7 19.6 6 21 6 21s1.3-.3 2.9-1.1c.4-.2.9-.1 1.2.1C10.7 20.6 11.3 21 12 21c5.52 0 10-4.03 10-9s-4.48-9-10-9z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 2c0 3 2.5 5 5 5" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 2c0 3-2.5 5-5 5" />
    </svg>
);

export const ClockIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

export const PaletteIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
  </svg>
);

export const CloudIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
    </svg>
);

export const CloudUploadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
    </svg>
);

export const CloudCheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
         <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);
