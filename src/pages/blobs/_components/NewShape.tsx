import { useState, useEffect, useRef } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import ShapePreview from './ShapePreview.tsx';
import { generateBlob, uploadDisabled } from '../../../utils';
import type { BlobProps } from '../../../types.ts';

interface Props {
    setLastMutationTime: Dispatch<SetStateAction<number>>;
}

type UploadStatus = 'idle' | 'uploading' | 'saved' | 'failed';

export default function NewShape({ setLastMutationTime }: Props) {
    const [blobData, setBlobData] = useState<BlobProps>();
    const [status, setStatus] = useState<UploadStatus>('idle');
    const pending = useRef(false);

    const randomizeBlob = () => {
        if (pending.current) return;
        setBlobData(generateBlob());
        setStatus('idle');
    };

    const uploadBlob = async () => {
        if (uploadDisabled || !blobData || pending.current || status === 'saved') return;
        pending.current = true;
        setStatus('uploading');
        try {
            const response = await fetch('/api/blobs', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(blobData.parameters)
            });
            if (!response.ok) throw new Error('Upload request failed');
            const receipt = await response.json();
            const name = blobData.parameters.name;
            // Older API revisions return the confirmation message without the key.
            const confirmed = receipt?.key === undefined
                ? receipt?.message === `Stored shape "${name}"`
                : receipt.key === name;
            if (!confirmed) {
                throw new Error('Missing save confirmation');
            }
            setStatus('saved');
            setLastMutationTime(Date.now());
        } catch {
            setStatus('failed');
        } finally {
            pending.current = false;
        }
    };

    useEffect(() => {
        setBlobData(generateBlob());
    }, []);

    return (
        <>
            <h2 className="mb-4 text-xl text-center sm:text-xl">New Random Shape</h2>
            <div className="w-full mb-6 bg-white rounded-lg">
                <div className="p-4 text-center text-gray-900 border-b border-gray-200 min-h-14">{blobData && <span>{blobData.parameters.name}</span>}</div>
                <div className="p-4 aspect-square text-primary">{blobData && <ShapePreview {...blobData} />}</div>
            </div>
            <div className="flex flex-wrap justify-center gap-4">
                <button className="btn" onClick={randomizeBlob} disabled={status === 'uploading'}>
                    Randomize
                </button>
                <button className="btn" onClick={uploadBlob} disabled={uploadDisabled || !blobData || status === 'uploading' || status === 'saved'}>
                    {status === 'uploading' ? 'Uploading…' : status === 'failed' ? 'Retry upload' : 'Upload'}
                </button>
            </div>
            <p role="status" className="mt-3 text-center">
                {status === 'uploading' && 'Saving your shape…'}
                {status === 'saved' && 'Shape saved.'}
                {status === 'failed' && 'Could not confirm the save. You can retry with the same shape.'}
            </p>
        </>
    );
}
