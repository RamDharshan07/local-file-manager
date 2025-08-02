// "use client";

// import Link from 'next/link';
// import { usePathname } from 'next/navigation';
// import { signIn, signOut, useSession } from "next-auth/react";

// const navLinks = [
//   { href: '/', label: 'Dashboard' },
// ];

// export default function Header() {
//   const pathname = usePathname();
//   const { data: session, status } = useSession();
//   return (
//     <header className="bg-gradient-to-r from-purplish via-darkish to-purplish border-b-4 border-purplish shadow-lg text-whitish fixed top-0 left-0 w-full z-50">
//       <nav className="max-w-6xl mx-auto flex items-center justify-between px-6 py-3">
//         <div className="text-xl font-bold text-purplish tracking-wide">Local File Manager</div>
//         <ul className="flex gap-6 items-center">
//           {navLinks.map(link => (
//             <li key={link.href}>
//               <Link
//                 href={link.href}
//                 className={`px-3 py-1 rounded transition font-medium ${
//                   pathname === link.href
//                     ? 'bg-purplish text-whitish'
//                     : 'hover:bg-purplish/80 hover:text-whitish text-whitish'
//                 }`}
//               >
//                 {link.label}
//               </Link>
//             </li>
//           ))}
//           <li>
//             {status === "loading" ? (
//               <span className="px-3 py-1">Loading...</span>
//             ) : session ? (
//               <button
//                 onClick={() => signOut()}
//                 className="bg-black text-white border border-white px-5 py-2 rounded font-semibold shadow hover:bg-gray-900 focus:bg-gray-900 transition-all duration-150"
//               >
//                 Sign Out
//               </button>
//             ) : (
//               <button
//                 onClick={() => signIn("github")}
//                 className="bg-black text-white border border-white px-5 py-2 rounded font-semibold shadow hover:bg-gray-900 focus:bg-gray-900 transition-all duration-150"
//               >
//                 Sign In
//               </button>
//             )}
//           </li>
//         </ul>
//       </nav>
//     </header>
//   );
// } 
"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signIn, signOut, useSession } from "next-auth/react";

const navLinks = [
  { href: '/', label: 'Dashboard' },
];

export default function Header() {
  const pathname = usePathname();
  const { data: session, status } = useSession();

  return (
    <header className="bg-gradient-to-r from-purplish via-darkish to-purplish border-b-4 border-purplish shadow-lg text-whitish fixed top-0 left-0 w-full z-50">
      <nav className="max-w-6xl mx-auto flex items-center justify-between px-6 py-3">
        <div className="text-xl font-bold text-purplish tracking-wide">Local File Manager</div>
        <ul className="flex gap-6 items-center">
          {navLinks.map(link => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`px-3 py-1 rounded transition font-medium ${
                  pathname === link.href
                    ? 'bg-purplish text-whitish'
                    : 'hover:bg-purplish/80 hover:text-whitish text-whitish'
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li>
            {status === "loading" ? (
              <span className="px-3 py-1">Loading...</span>
            ) : session ? (
              <div className="flex items-center gap-3">
                {session.user.image && (
                  <img
                    src={session.user.image}
                    alt={session.user.name}
                    className="w-8 h-8 rounded-full border border-white"
                  />
                )}
                <span className="font-semibold">{session.user.name}</span>
                <button
                  onClick={() => signOut()}
                  className="bg-black text-white border border-white px-5 py-2 rounded font-semibold shadow hover:bg-gray-900 focus:bg-gray-900 transition-all duration-150"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                onClick={() => signIn("github")}
                className="bg-black text-white border border-white px-5 py-2 rounded font-semibold shadow hover:bg-gray-900 focus:bg-gray-900 transition-all duration-150"
              >
                Sign In
              </button>
            )}
          </li>
        </ul>
      </nav>
    </header>
  );
}