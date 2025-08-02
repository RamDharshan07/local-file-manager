"use client";
import FileExplorer from '../components/FileExplorer';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center py-10 gap-8">
      <FileExplorer />
    </div>
  );
}
