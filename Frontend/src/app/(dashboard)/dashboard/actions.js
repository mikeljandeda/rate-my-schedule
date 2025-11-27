"use server"

import {AddFriend_Client, RemoveFriend_Client, searchUsersByUsername_Client} from "@/lib/db";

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