import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import {
    Bold,
    Code,
    Eye,
    EyeOff,
    Italic,
    List,
    ListOrdered,
    Type,
} from 'lucide-react';
import { useState } from 'react';

interface SimpleEditorProps {
    value: string;
    onChange: (value: string) => void;
    variables?: Array<{ key: string; label: string }>;
    onInsertVariable?: (variable: string) => void;
}

export default function SimpleEditor({
    value,
    onChange,
    variables = [],
    onInsertVariable,
}: SimpleEditorProps) {
    const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit');

    const formatText = (tag: string) => {
        const textarea = document.getElementById(
            'email-body-editor',
        ) as HTMLTextAreaElement;
        if (!textarea) return;

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const selectedText = value.substring(start, end);

        let newText = '';
        if (selectedText) {
            newText =
                value.substring(0, start) +
                `<${tag}>${selectedText}</${tag}>` +
                value.substring(end);
        } else {
            newText =
                value.substring(0, start) +
                `<${tag}></${tag}>` +
                value.substring(start);
        }

        onChange(newText);

        // Focus back and set cursor position
        setTimeout(() => {
            textarea.focus();
            const newCursorPos =
                start +
                (selectedText ? tag.length * 2 + 5 : tag.length * 2 + 2);
            textarea.setSelectionRange(newCursorPos, newCursorPos);
        }, 0);
    };

    const insertHtml = (html: string) => {
        const textarea = document.getElementById(
            'email-body-editor',
        ) as HTMLTextAreaElement;
        if (!textarea) return;

        const start = textarea.selectionStart;
        const newValue =
            value.substring(0, start) + html + value.substring(start);
        onChange(newValue);

        setTimeout(() => {
            textarea.focus();
            textarea.setSelectionRange(
                start + html.length,
                start + html.length,
            );
        }, 0);
    };

    return (
        <div className="overflow-hidden rounded-lg border">
            {/* Toolbar */}
            <div className="flex items-center justify-between border-b px-4 py-2">
                <div className="flex items-center gap-1">
                    <Tabs>
                        <TabsList className="bg-transparent">
                            <TabsTrigger
                                value="edit"
                                className="data-[state=active]:bg-white"
                                onClick={() => setViewMode('edit')}
                            >
                                <Type className="mr-2 h-4 w-4" />
                                Edit
                            </TabsTrigger>
                            <TabsTrigger
                                value="preview"
                                className="data-[state=active]:bg-white"
                                onClick={() => setViewMode('preview')}
                            >
                                {viewMode === 'preview' ? (
                                    <EyeOff className="mr-2 h-4 w-4" />
                                ) : (
                                    <Eye className="mr-2 h-4 w-4" />
                                )}
                                Preview
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>

                    {viewMode === 'edit' && (
                        <>
                            <div className="mx-2 h-6 w-px " />

                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => formatText('strong')}
                                title="Bold"
                            >
                                <Bold className="h-4 w-4" />
                            </Button>

                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => formatText('em')}
                                title="Italic"
                            >
                                <Italic className="h-4 w-4" />
                            </Button>

                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                    insertHtml(
                                        '<ul>\n  <li>List item</li>\n</ul>',
                                    )
                                }
                                title="Bullet List"
                            >
                                <List className="h-4 w-4" />
                            </Button>

                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                    insertHtml(
                                        '<ol>\n  <li>List item</li>\n</ol>',
                                    )
                                }
                                title="Numbered List"
                            >
                                <ListOrdered className="h-4 w-4" />
                            </Button>

                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => insertHtml('<br>')}
                                title="Line Break"
                            >
                                <Code className="h-4 w-4" />
                            </Button>
                        </>
                    )}
                </div>

                {variables.length > 0 && onInsertVariable && (
                    <select
                        className="rounded border px-2 py-1 text-sm"
                        onChange={(e) => {
                            if (e.target.value) {
                                onInsertVariable(e.target.value);
                                e.target.value = '';
                            }
                        }}
                    >
                        <option value="">Insert Variable...</option>
                        {variables.map((variable) => (
                            <option key={variable.key} value={variable.key}>
                                {variable.label} ({'{' + variable.key + '}'})
                            </option>
                        ))}
                    </select>
                )}
            </div>

            {/* Editor/Preview Area */}
            <div className="min-h-[400px]">
                {viewMode === 'edit' ? (
                    <Textarea
                        id="email-body-editor"
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        className="min-h-[400px] resize-none rounded-none border-0 font-mono text-sm focus-visible:ring-0"
                        placeholder="Write your email content here... You can use HTML tags and variables in curly braces."
                    />
                ) : (
                    <div className="min-h-[400px]  p-4">
                        <div
                            className="prose max-w-none space-x-1"
                            dangerouslySetInnerHTML={{
                                __html: value.replace(
                                    /\{(\w+)\}/g,
                                    '<span class="bg-gray-700 py-1 px-1 rounded">{$1}</span>',
                                ),
                            }}
                        />
                    </div>
                )}
            </div>

            {/* Footer Help Text */}
            <div className="border-t bg-gray-50 px-4 py-2 text-sm text-gray-600">
                <p>
                    💡 <strong>Tips:</strong> Use HTML tags for formatting.
                    Variables: {'{variable_name}'}. Common tags:{' '}
                    {'<strong>bold</strong>'}, {'<em>italic</em>'}, {'<br>'}{' '}
                    line break, {'<ul><li>list</li></ul>'}
                </p>
            </div>
        </div>
    );
}
