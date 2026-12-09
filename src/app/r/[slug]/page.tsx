import { Suspense } from 'react';
import { connection } from 'next/server';
import ReleaseContent from './ReleaseContent';

async function DynamicMarker() {
  await connection();
  return null;
}

export default function PublicReleasePage() {
  return (
    <>
      <Suspense fallback={null}>
        <DynamicMarker />
      </Suspense>
      <ReleaseContent />
    </>

    
  );

}
