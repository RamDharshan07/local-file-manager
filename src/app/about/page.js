export default function AboutPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh]">
      <div className="bg-whitish rounded-lg shadow p-8 max-w-xl w-full">
        <h2 className="text-2xl font-bold text-purplish mb-4">About Local File Manager</h2>
        <p className="text-darkish mb-2">
          Local File Manager is a modern web app for managing your files and folders. It features a beautiful, responsive UI with a 60:30:10 color scheme (darkish, whitish, purplish), and supports full CRUD operations using MongoDB.
        </p>
        <ul className="list-disc pl-6 text-darkish">
          <li>Upload, rename, and delete files/folders</li>
          <li>Modern dashboard with navigation</li>
          <li>Built with Next.js, Tailwind CSS, and MongoDB</li>
        </ul>
      </div>
    </div>
  );
} 