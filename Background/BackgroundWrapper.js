// import React from 'react';

// const GlassBackground = ({ children }) => {
//   return (
//     <div className="relative min-h-screen w-full bg-gray-50 flex items-center justify-center overflow-hidden">
      
//       {/* --- LIQUID BACKGROUND BLOBS --- */}
//       <div className="absolute inset-0 w-full h-full">
        
//         {/* Blob 1: Purple (Top Left) */}
//         <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        
//         {/* Blob 2: Yellow (Top Right) */}
//         <div className="absolute top-0 -right-4 w-72 h-72 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        
//         {/* Blob 3: Pink (Bottom Left) */}
//         <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
        
//         {/* Blob 4: Blue (Moving around center) */}
//         <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-blue-200 rounded-full mix-blend-multiply filter blur-2xl opacity-70 animate-blob"></div>
      
//       </div>

//       {/* --- CONTENT LAYER (Your Cards Go Here) --- */}
//       <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 p-10">
//         {children}
//       </div>


//       {/* --- TAILWIND ANIMATION CONFIG (Add to global css or tailwind.config.js) ---
//           If you can't edit config, put this style block at the top of this file 
//       */}
//       <style>{`
//         @keyframes blob {
//           0% { transform: translate(0px, 0px) scale(1); }
//           33% { transform: translate(30px, -50px) scale(1.1); }
//           66% { transform: translate(-20px, 20px) scale(0.9); }
//           100% { transform: translate(0px, 0px) scale(1); }
//         }
//         .animate-blob {
//           animation: blob 7s infinite;
//         }
//         .animation-delay-2000 {
//           animation-delay: 2s;
//         }
//         .animation-delay-4000 {
//           animation-delay: 4s;
//         }
//       `}</style>
//     </div>
//   );
// };

// export default GlassBackground;

import React from 'react';

const GlassBackground = ({ children }) => {
  return (
    <div className="relative min-h-screen w-full bg-slate-50 flex flex-col items-center justify-center overflow-hidden font-sans text-slate-900">
      
      {/* --- LAYER 1: TECHNICAL GRID PATTERN --- 
          This adds that "Engineering/SaaS" look used by companies like Stripe/Vercel.
      */}
      <div className="absolute inset-0 z-0 w-full h-full bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:20px_20px] opacity-70"></div>

      {/* --- LAYER 2: AMBIENT GRADIENT ORBS --- 
          Larger, slower, and lower opacity for a "breathing" effect.
      */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {/* Orb 1: Indigo (Trust/Academic) - Top Right */}
        <div className="absolute -top-[10%] -right-[10%] w-[40rem] h-[40rem] bg-indigo-400/30 rounded-full mix-blend-multiply filter blur-[80px] opacity-50 animate-blob"></div>
        
        {/* Orb 2: Teal/Emerald (Growth/Success) - Bottom Left */}
        <div className="absolute -bottom-[10%] -left-[10%] w-[40rem] h-[40rem] bg-emerald-400/30 rounded-full mix-blend-multiply filter blur-[80px] opacity-50 animate-blob animation-delay-4000"></div>
        
        {/* Orb 3: Slate/Blue (Stability) - Center Floating */}
        <div className="absolute top-[20%] left-[20%] w-[30rem] h-[30rem] bg-blue-300/30 rounded-full mix-blend-multiply filter blur-[80px] opacity-40 animate-blob animation-delay-2000"></div>
      </div>

      {/* --- LAYER 3: CONTENT CONTAINER --- 
          Centered, structured, and distinct from the background.
      */}
      <main className="relative z-10 w-full max-w-7xl mx-auto px-6 py-12">
        {/* Header Section (Optional context for the page) */}
        {/* <div className="mb-12 text-center">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-800">
              Course Dashboard
            </h1>
            <p className="mt-2 text-slate-500">Access your lectures and learning materials.</p>
        </div> */}

        {/* The Grid for your Glass Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {children}
        </div>
      </main>

      {/* --- ANIMATION STYLES --- 
          Slower animation (20s) for a calm, non-distracting feel.
      */}
      <style>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.05); }
          66% { transform: translate(-20px, 20px) scale(0.95); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 20s infinite alternate cubic-bezier(0.4, 0, 0.2, 1);
        }
        .animation-delay-2000 {
          animation-delay: 4s;
        }
        .animation-delay-4000 {
          animation-delay: 8s;
        }
      `}</style>
    </div>
  );
};

export default GlassBackground;

