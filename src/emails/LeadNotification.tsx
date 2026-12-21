import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Text,
} from "react-email";
import type { Lead } from "@/lib/leads";
import { body, container, heading, label, line, value } from "./theme";

/** To the team: everything about a new lead. A reply goes to the lead. */
export function LeadNotification({ lead }: { lead: Lead }) {
  const { first, last } = lead.attribution ?? {};
  const cameFrom = last?.utm_source ?? last?.referrer ?? "Direct";
  const rows = [
    ["Call", lead.booking?.startsAt],
    ["Name", lead.name],
    ["Email", lead.email],
    ["Business", lead.business],
    ["Problem", lead.problem],
    ["Came from", cameFrom],
    ["Campaign", last?.utm_campaign],
    ["First visit", first && `${first.at.slice(0, 10)}, ${first.landing}`],
  ].filter(([, text]) => text);

  return (
    <Html lang="en">
      <Head />
      <Preview>{lead.problem || lead.email}</Preview>
      <Body style={body}>
        <Container style={container}>
          <Heading style={heading}>
            {lead.booking ? "Call booked" : "New lead"}
          </Heading>
          {rows.map(([name, text]) => (
            <div key={name}>
              <Text style={label}>{name}</Text>
              <Text style={value}>{text}</Text>
            </div>
          ))}
          <Hr style={line} />
          <Text style={label}>Reply to this email to answer the lead.</Text>
        </Container>
      </Body>
    </Html>
  );
}
