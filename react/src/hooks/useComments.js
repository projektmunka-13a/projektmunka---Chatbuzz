// Egy poszt hozzászólásai a backendből.
import { api } from "../Api";
import useRemoteList from "./useRemoteList";

export default function useComments(postId) {
  return useRemoteList(() => api.getComments(postId), [postId]);
}