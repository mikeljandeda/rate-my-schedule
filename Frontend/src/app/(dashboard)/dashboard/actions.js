"use server"

import {AddFriend_Client, RemoveFriend_Client, searchUsersByUsername_Client, verifyCurrentPassword_Client_Settings, updatePassword_Client_Settings, deleteAccount_Client_Settings, updateAccountDetails} from "@/lib/db";

export async function addFriend(username, friendEmail) {
  return await AddFriend_Client(username, friendEmail);
}

export async function removeFriend(username, friendEmail) {
  return await RemoveFriend_Client(username, friendEmail);
}

export async function getFriends(username) {
  return await GetFriends_Client(username);
}

export async function searchUsers(query) {
  return await searchUsersByUsername_Client(query);
}

export async function verifyCurrentPassword(username, oldpassword) {
  return await verifyCurrentPassword_Client_Settings(username, oldpassword);
}

export async function updatePassword(username, newpassword) {
  return await updatePassword_Client_Settings(username, newpassword);
}

export async function deleteAccount(username) {
  return await deleteAccount_Client_Settings(username);
}

export async function updateAccount(user_email, new_username, new_userEmail, new_fullname) {
  return await updateAccountDetails(user_email, new_username, new_userEmail, new_fullname);
}

