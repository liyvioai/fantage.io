import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Text,
} from "react-email";
import { CONTACT_FORM } from "@/content/contact";
import { SITE } from "@/content/site";
import { body, container, heading, label, value } from "./theme";

/**
 * To the lead. It repeats nothing they typed: anyone can enter somebody else's
 * address, and this must not carry their text there.
 */
export function LeadConfirmation() {
  const { title, body: text } = CONTACT_FORM.success;
  return (
    <Html lang="en">
      <Head />
      <Preview>{text}</Preview>
      <Body style={body}>
        <Container style={container}>
          <Heading style={heading}>{title}</Heading>
          <Text style={value}>{text}</Text>
          <Text style={label}>
            {SITE.name} ·{" "}
            <Link href={`mailto:${SITE.email}`}>{SITE.email}</Link>
          </Text>
        </Container>
      </Body>
    </Html>
  );
}
