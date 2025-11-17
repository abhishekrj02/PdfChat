import Image from "next/image";
import FileUploadComponent from "./components/fileupload";

export default function Home() {
  return (
    <div className="min-h-screen w-screen flex ">
      <div className="w-[30%] min-h-screen flex justify-center items-center p-4 ">
        <FileUploadComponent />
      </div>
      <div className="w-[70%]  min-h-screen border-l-2">2</div>
    </div>
  );
}
