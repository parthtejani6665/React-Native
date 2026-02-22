import { Camera } from 'expo-camera';
import * as Contacts from 'expo-contacts';
import * as ImagePicker from 'expo-image-picker';

export async function requestCameraPermission() {
  const { status, canAskAgain } = await Camera.requestCameraPermissionsAsync();
  return { status, canAskAgain };
}

export async function requestContactsPermission() {
  const { status, canAskAgain } =
    await Contacts.requestPermissionsAsync();

  return { status, canAskAgain };
}

export async function requestGalleryPermission() {
  const result =
    await ImagePicker.requestMediaLibraryPermissionsAsync();

  return {
    status: result.status,
    accessPrivileges: result.accessPrivileges, // full | limited | none
    canAskAgain: result.canAskAgain,
  };
}