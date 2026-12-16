'use client';
import {useState} from 'react';
import {useEditor,EditorContent} from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
export function LessonEditor(){
 const [body,setBody]=useState(''),[doc,setDoc]=useState('');
 const editor=useEditor({extensions:[StarterKit.configure({link:false})],content:'',immediatelyRender:false,
 editorProps:{attributes:{'aria-label':'Lesson content',class:'academic-editable',style:'min-height:160px;padding:12px;border:1px solid currentColor;border-radius:8px'}},
 onUpdate:({editor})=>{setBody(editor.getText({blockSeparator:'\n'}));setDoc(JSON.stringify(editor.getJSON()))}});
 return <div className="panel"><label>Lesson content / description</label><div className="fields" role="toolbar" aria-label="Text formatting">{editor&&<><button type="button" className="button secondary" onClick={()=>editor.chain().focus().toggleBold().run()}>Bold</button><button type="button" className="button secondary" onClick={()=>editor.chain().focus().toggleItalic().run()}>Italic</button><button type="button" className="button secondary" onClick={()=>editor.chain().focus().toggleHeading({level:2}).run()}>Heading</button><button type="button" className="button secondary" onClick={()=>editor.chain().focus().toggleBulletList().run()}>List</button><button type="button" className="button secondary" onClick={()=>editor.chain().focus().toggleBlockquote().run()}>Quote</button><button type="button" className="button secondary" onClick={()=>editor.chain().focus().undo().run()}>Undo</button></>}</div><EditorContent editor={editor}/><input type="hidden" name="body" value={body}/><input type="hidden" name="body_document" value={doc}/><p className="small muted">Use double dollar signs for mathematical expressions. Content is saved with the activity.</p>{!editor&&<p>Loading editor…</p>}</div>
}