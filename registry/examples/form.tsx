"use client"

import { useState } from "react"
import { Button } from "@/components/preview-ui/base/button"
import { FieldGroup } from "@/components/preview-ui/base/field"
import { PortableTextFormEditor } from "../blocks/form-editor"

export default function FeedbackForm() {
  const [submitted, setSubmitted] = useState(false)

  return (
    <form
      onReset={() => setSubmitted(false)}
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        // Pass data to your save handler. The "body" entry is a JSON string.
        setSubmitted(data.has("body"))
      }}
    >
      <FieldGroup>
        <PortableTextFormEditor
          name="body"
          label="Feedback"
          description="Tell us what worked and what we could improve."
          required
          requiredMessage="Write some feedback before submitting."
          contentProps={{ placeholder: "Share your thoughts..." }}
          onChange={() => setSubmitted(false)}
        />
        <div className="flex flex-wrap items-center gap-2">
          <Button type="submit">Submit</Button>
          <Button type="reset" variant="outline">
            Reset
          </Button>
          <span role="status" className="text-sm text-muted-foreground">
            {submitted && "Form validated. Nothing was sent."}
          </span>
        </div>
      </FieldGroup>
    </form>
  )
}
