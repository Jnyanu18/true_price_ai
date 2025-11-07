'use client';

import { useState, useRef, useEffect } from 'react';
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { uploadAndVerify } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Image from 'next/image';
import { UploadCloud, X, Loader2, Edit, TestTube2 } from 'lucide-react';
import { VerificationResult } from './VerificationResult';
import type { Verification } from '@/lib/types';
import { useUser } from '@/firebase';
import Link from 'next/link';

const initialState = {
  status: 'idle',
  message: '',
  verification: undefined,
};

function SubmitButton({
  isFileSelected,
  onReset,
}: {
  isFileSelected: boolean;
  onReset: () => void;
}) {
  const { pending } = useFormStatus();

  return (
    <div className="flex items-center gap-4 flex-wrap">
      <Button type="submit" name="action" value="upload" disabled={!isFileSelected || pending}>
        {pending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Verifying...
          </>
        ) : (
          'Verify Image'
        )}
      </Button>
      <Button
        type="button"
        variant="outline"
        onClick={onReset}
        disabled={pending}
      >
        Reset
      </Button>
      <Link href="/verify/manual" passHref>
        <Button type="button" variant="secondary" disabled={pending}>
          <Edit className="mr-2 h-4 w-4" />
          Manual Price Check
        </Button>
      </Link>
      <Button type="submit" name="action" value="demo" variant="outline" disabled={pending}>
        <TestTube2 className="mr-2 h-4 w-4" />
        Use Demo Image
      </Button>
    </div>
  );
}

export function UploadForm() {
  const [formState, formAction] = useActionState(uploadAndVerify, initialState);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const { user } = useUser();
  const [isPending, setIsPending] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const handleFormAction = (payload: FormData) => {
    setIsPending(true);
    formAction(payload);
  }

  useEffect(() => {
    if (formState.status !== 'idle') {
      setIsPending(false);
    }
  }, [formState.status]);


  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPending) {
      setProgress(0);
      // Simulate progress
      timer = setInterval(() => {
        setProgress(prev => {
          if (prev >= 95) {
            clearInterval(timer);
            return prev;
          }
          return prev + Math.floor(Math.random() * 10) + 5;
        });
      }, 400);
    } else {
        setProgress(100);
        setTimeout(() => setProgress(0), 1000);
    }
    return () => clearInterval(timer);
  }, [isPending]);


  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(f);
      // This is not ideal, we should probably have a separate reset action
      if(formState) {
        formState.status = 'idle';
        formState.verification = undefined;
      }
    }
  };

  const handleReset = () => {
    setFile(null);
    setPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    // This is not ideal, we should probably have a separate reset action
    if(formState) {
        formState.status = 'idle';
        formState.verification = undefined;
    }
  };

  const verificationResult = formState.verification as Verification | undefined;

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <div>
        <form action={handleFormAction}>
          <input type="hidden" name="userId" value={user?.uid || ''} />
          <div className="grid w-full items-center gap-4">
            <div className="flex flex-col space-y-2">
              <Label htmlFor="file-upload">Receipt Image</Label>
              <div className="relative">
                <Input
                  id="file-upload"
                  name="file"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  ref={fileInputRef}
                  className="hidden"
                />
                <Label
                  htmlFor="file-upload"
                  className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer bg-card hover:bg-secondary transition-colors"
                >
                  {preview ? (
                    <div className="relative w-full h-full">
                      <Image
                        src={preview}
                        alt="File preview"
                        fill
                        className="object-contain rounded-lg p-2"
                      />
                       <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2 h-7 w-7 rounded-full"
                        onClick={(e) => { e.preventDefault(); handleReset(); }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
                      <UploadCloud className="w-10 h-10 mb-3 text-muted-foreground" />
                      <p className="mb-2 text-sm text-muted-foreground">
                        <span className="font-semibold">Click to upload</span> or drag and drop
                      </p>
                      <p className="text-xs text-muted-foreground">PNG, JPG, or GIF</p>
                    </div>
                  )}
                </Label>
              </div>
            </div>
            
            <div className="h-10">
              {isPending && (
                 <div className="space-y-2">
                    <div className="w-full bg-secondary rounded-full h-2.5">
                        <div className="bg-primary h-2.5 rounded-full" style={{ width: `${progress}%`, transition: 'width 0.5s ease-in-out' }}></div>
                    </div>
                    <p className="text-sm text-muted-foreground">Analyzing image... please wait.</p>
                 </div>
              )}
            </div>

            <SubmitButton isFileSelected={!!file} onReset={handleReset} />
          </div>
        </form>
      </div>

      <div className="flex items-center justify-center">
        {verificationResult ? (
          <VerificationResult verification={verificationResult} imagePreview={preview || verificationResult.imageUrl} />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-secondary/50 rounded-lg p-8 text-center border-dashed border-2">
            <h3 className="text-lg font-semibold">Verification Result</h3>
            <p className="text-muted-foreground text-sm">Your verification results will appear here once processing is complete.</p>
          </div>
        )}
      </div>
    </div>
  );
}
