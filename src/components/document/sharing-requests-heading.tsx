import { Button } from "@/ui/Button";

interface Properties {
  onClose: () => void;
}

export function SharingRequestsHeading(props: Properties) {
  const { onClose } = props;

  return (
    <div className="share-dialog-head">
      <h2 id="sharing-requests-title">Sharing requests</h2>
      <Button className="ghost small" onClick={onClose} type="button">
        Close
      </Button>
    </div>
  );
}
