'use client'
import * as React from 'react';
import { Upload } from 'lucide-react';



const FileUploadComponent: React.FC = () => {
    const handleFileUploadButtonClick = () => {
        const e1 = document.createElement('input');
        // e1.setAttribute('type', 'file');
        // e1.setAttribute('accept', 'application/pdf');
        e1.type = 'file';
        e1.accept = '.pdf';
        e1.onchange = async (event: Event) => {
            const target = event.target as HTMLInputElement;
            if (target.files && target.files.length > 0) {
                const file = target.files[0];
                console.log('Selected file:', file);
                if (file) {
                    const formData = new FormData();
                    formData.append('pdf', file);
                    await fetch('http://localhost:8000/upload/pdf', {
                        method: 'POST',
                        body: formData,
                    })
                        .then(response => response.json())
                        .then(data => {
                            console.log('Success:', data);
                        })
                        .catch((error) => {
                            console.error('Error:', error);
                        });
                }

            }
        };
        e1.click();
    }


    return (
        <div className='bg-gray-900 text-white flex justify-center items-center p-4 border-2 rounded-2xl cursor-pointer'>
            <div onClick={handleFileUploadButtonClick} className='flex justify-center items-center flex-col'>
                <h3>Upload PDF File</h3>
                <Upload />
            </div>
        </div>
    );
}

export default FileUploadComponent;