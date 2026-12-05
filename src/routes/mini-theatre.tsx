import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/mini-theatre")({
  beforeLoad: () => {
    throw redirect({ to: "/mini-hall", statusCode: 301 });
  },
});
