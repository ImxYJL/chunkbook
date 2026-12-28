import { parseMarkdown } from '@/utils/markdown';

type SentenceTextProps = {
  children: string;
};

/** 문장에서 **로 감싼 부분을 볼드로 보여 준다. */
export const SentenceText = ({ children }: SentenceTextProps) =>
  parseMarkdown(children)
    .flatMap(({ segments }) => segments)
    .map(({ text, isBold }, index) =>
      isBold ? (
        <b key={index} className="font-extrabold">
          {text}
        </b>
      ) : (
        text
      ),
    );
