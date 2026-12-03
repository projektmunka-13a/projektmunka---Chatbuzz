// A hírfolyam posztjai a backendből, a legújabb elöl.
import { api } from "../Api";
import useRemoteList from "./useRemoteList";

const byNewestFirst = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);

export default function usePosts() {
  const result = useRemoteList(api.getPosts);
  return { ...result, data: [...result.data].sort(byNewestFirst) };
}