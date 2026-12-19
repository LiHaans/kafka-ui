import React from 'react';
import * as S from 'components/Topics/Topic/Messages/Filters/Filters.styled';
import { Button } from 'components/common/Button/Button';
import Flexbox from 'components/common/FlexBox/FlexBox';

interface InfoModalProps {
  toggleIsOpen(): void;
}

const InfoModal: React.FC<InfoModalProps> = ({ toggleIsOpen }) => {
  return (
    <S.InfoModal>
      <S.InfoHeading>智能消息过滤器使用 CEL 语法</S.InfoHeading>
      <S.InfoParagraph>
        <b>上下文变量</b>
      </S.InfoParagraph>
      <ol aria-label="过滤器说明">
        <S.ListItem>key（尽可能解析为 JSON）</S.ListItem>
        <S.ListItem>value（尽可能解析为 JSON）</S.ListItem>
        <S.ListItem>keyAsText</S.ListItem>
        <S.ListItem>valueAsText</S.ListItem>
        <S.ListItem>headers（消息头）</S.ListItem>
        <S.ListItem>partition</S.ListItem>
        <S.ListItem>timestampMs</S.ListItem>
      </ol>
      <S.InfoParagraph>
        <b>JSON 解析规则</b>
      </S.InfoParagraph>
      <S.InfoParagraph>
        Key 和 Value 可解析时绑定为 JSON 对象，否则为 null。
      </S.InfoParagraph>
      <S.InfoParagraph>
        <b>过滤示例</b>
      </S.InfoParagraph>
      <ol aria-label="过滤器说明">
        <S.ListItem>
          <code>
            has(record.keyAsText) &&
            record.keyAsText.matches(&quot;.*[Gg]roovy.*&quot;)
          </code>{' '}
          — 对字符串形式的 Key 使用正则匹配
        </S.ListItem>
        <S.ListItem>
          <code>
            has(record.key.name.first) && record.key.name.first ==
            &apos;user1&apos;
          </code>{' '}
          — Key 为 JSON 时按字段匹配
        </S.ListItem>
        <S.ListItem>
          <code>
            record.headers.size() == 1 && !has(record.headers.k1) &&
            record.headers[&apos;k2&apos;] == &apos;v2&apos;
          </code>
        </S.ListItem>
      </ol>
      <Flexbox justifyContent="center" margin="20px 0 0 0">
        <Button
          buttonSize="M"
          buttonType="secondary"
          type="button"
          onClick={toggleIsOpen}
        >
          确定
        </Button>
      </Flexbox>
    </S.InfoModal>
  );
};

export default InfoModal;
