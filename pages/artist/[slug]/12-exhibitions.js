import { useRouter } from "next/router";
import ArtistPage from "../../../components/ArtistPage";

export default function Page() {
  const { query } = useRouter();
  return <ArtistPage slug={query.slug || "artist-name"} tab="exhibitions" />;
}
