'use client';
import { shrinkPhotoInput } from '@/lib/shrinkPhoto';

// A photo picker that shrinks big phone photos before they are sent.
export default function PhotoPicker({ label = 'Photo from your phone', id }) {
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <input id={id} name="photo" type="file" accept="image/*" onChange={(e) => shrinkPhotoInput(e.target.form)} />
    </>
  );
}
