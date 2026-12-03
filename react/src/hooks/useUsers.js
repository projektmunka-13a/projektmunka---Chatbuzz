// A regisztrált felhasználók listája a backendből.
import { api } from "../Api";
import useRemoteList from "./useRemoteList";

export default function useUsers() {
  return useRemoteList(api.getUsers);
}