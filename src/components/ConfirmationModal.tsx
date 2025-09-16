import React, { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';

interface ConfirmationModalProps {
    show: boolean;
    title: string;
    message: string;
    onConfirm: React.Dispatch<React.SetStateAction<void>>;
    onClose: React.Dispatch<React.SetStateAction<void>>;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
    show,
    title,
    message,
    onConfirm,
    onClose
}) => {
    const [loading, setLoading] = useState(false);

    return (
        <Dialog.Root open={show} onOpenChange={(open) => !open && onClose()}>
            <Dialog.Portal>
                <Dialog.Overlay className="z-20 fixed inset-0 bg-black/50" />
                <Dialog.Content className="z-20 fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white p-6 rounded-lg shadow-lg backdrop-blur-sm ">
                    <Dialog.Title className="text-lg font-bold">{title}</Dialog.Title>
                    <Dialog.Description className="mt-2 text-sm text-gray-600">
                        {message}
                    </Dialog.Description>
                    <div className="mt-4 flex justify-end space-x-2">
                        <button
                            className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 cursor-pointer"
                            onClick={() => onClose()}
                        >
                            Cancel
                        </button>
                        <button
                            className="px-4 py-2 bg-[#ee8243] text-white rounded hover:bg-[#bc4d0c] cursor-pointer flex flex-row justify-center items-center"
                            onClick={() => {
                                setLoading(true);
                                onConfirm();
                            }}
                        >
                            {
                                loading ? <svg
                                    className="h-5 w-5 animate-spin text-white"
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        className="opacity-75"
                                        fill="currentColor"
                                        d="M3 12a9 9 0 019-9v4a5 5 0 00-5 5H3z"
                                    ></path>
                                </svg> : <div className='px-2'>Confirm</div>
                            }
                        </button>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
};

export default ConfirmationModal;