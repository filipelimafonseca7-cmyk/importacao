"""Converte uma apostila em PDF para Markdown com o Docling."""

import argparse
from pathlib import Path

from docling.datamodel.base_models import InputFormat
from docling.datamodel.pipeline_options import PdfPipelineOptions
from docling.document_converter import DocumentConverter, PdfFormatOption


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pdf", type=Path, help="Arquivo PDF de entrada")
    parser.add_argument("--saida", type=Path, help="Caminho do arquivo Markdown")
    parser.add_argument(
        "--sem-ocr", action="store_true", help="Usar apenas o texto embutido"
    )
    args = parser.parse_args()
    if args.pdf.suffix.lower() != ".pdf" or not args.pdf.is_file():
        parser.error("Informe o caminho de um arquivo PDF existente.")

    output = args.saida or Path("resultado") / f"{args.pdf.stem}.md"
    if output.suffix.lower() != ".md":
        parser.error("O arquivo de saída deve terminar em .md.")

    options = PdfPipelineOptions(do_ocr=not args.sem_ocr)
    converter = DocumentConverter(
        allowed_formats=[InputFormat.PDF],
        format_options={InputFormat.PDF: PdfFormatOption(pipeline_options=options)},
    )
    result = converter.convert(args.pdf)
    markdown = result.document.export_to_markdown()

    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(markdown, encoding="utf-8")
    print(f"Markdown salvo em {output}")


if __name__ == "__main__":
    main()
