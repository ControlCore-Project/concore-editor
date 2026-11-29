import React, {
    useCallback, useEffect, useState, createRef,
} from 'react';
import './nodeDetails.css';
// import ColorBox from './ColorBox';
import localStorageManager from '../../graph-builder/local-storage-manager';

const NodeDetails = ({
    data, setData, submit, labelAllowed, state,
}) => {
    const inputRef = useCallback((node) => node && node.focus(), []);
    const textRef = createRef();
    const [widthSet] = useState(false);
    const [mdList, setMdList] = useState([]);
    const [mdCont, setMdCont] = useState(new Map(''));
    const [labelName, setLabelName] = useState('');
    const [labelFile, setLabelFile] = useState('');
    const indexOfFile = [];
    indexOfFile.push(0);

    const currentLabel = String(data.label || '');
    const currentSummary = String(data.summary || '');

    const setStyle = (prop) => {
        setData({ ...data, style: { ...data.style, ...prop } });
    };

    useEffect(() => {
        const list = mdList;
        state.fileState.forEach((ele) => {
            if (ele.key.toString().includes('.md')) {
                list.push(ele);
                setMdList(list);
                let mdmap = new Map();
                mdmap = mdCont;
                const fr = new FileReader();
                fr.onload = (x) => {
                    const strCont = '   DESC: ';
                    mdmap.set(ele, strCont.concat(x.target.result.slice(0, 50).replace('#', '')));
                    setMdCont(mdmap);
                };
                fr.readAsText(ele.fileObj);
            }
        });
    }, [state.fileState]);

    useEffect(() => {
        if (!widthSet && textRef.current) {
            setStyle({
                width: Math.max(data.style.width, Math.min(500, textRef.current.offsetWidth + 20)),
            });
        }
    }, [!widthSet && data.label]);

    useEffect(() => {
        setLabelName(currentLabel.split(':')[0]);
    }, [currentLabel]);

    return (
        <div className="nodeform" onSubmit={submit}>
            <div className="parent-div" style={{ height: data.style.height }}>
                <div
                    className="node-div"
                    style={{
                        ...data.style,
                        borderRadius: data.style.shape === 'ellipse' ? '100%' : 0,
                    }}
                >
                    <span ref={textRef}>{labelAllowed ? currentLabel : ''}</span>
                </div>
            </div>
            <div className="form" style={{ padding: 20 }}>
                {/* <div> Shape</div>
                <div>
                    <label htmlFor="rectangle">
                        <input
                            type="radio"
                            name="shape"
                            value="rectangle"
                            checked={data.style.shape === 'rectangle'}
                            onChange={() => setStyle({ shape: 'rectangle' })}
                        />
                        Rectangle
                    </label>
                </div>
                <div>
                    <label htmlFor="ellipse">
                        <input
                            type="radio"
                            name="shape"
                            value="ellipse"
                            checked={data.style.shape === 'ellipse'}
                            onChange={() => setStyle({ shape: 'ellipse' })}
                        />
                        Ellipse
                    </label>
                </div>
                <div /> */}

                {labelAllowed ? <div> Label</div> : ''}
                {labelAllowed ? (
                    <>
                        <input
                            className="nodeLabel"
                            ref={inputRef}
                            type="text"
                            required
                            label="Node Label"
                            placeholder="Enter Node Label"
                            value={currentLabel.split(':')[0]}
                            onChange={(e) => {
                                if (e.target.value.slice(-1) !== ':') {
                                    setLabelName(`${e.target.value}:`);
                                    setData({ ...data, label: `${e.target.value}:${labelFile}` });
                                } else {
                                    setLabelName(e.target.value);
                                    setData({ ...data, label: e.target.value + labelFile });
                                }
                            }}
                        />

                        <input
                            className="nodeLabelFile"
                            type="text"
                            label="Node Label file"
                            placeholder="Select file"
                            value={currentLabel.split(':')[1] || ''}
                            onChange={(e) => {
                                const selectedFile = e.target.value
                                    .split('/')
                                    .pop()
                                    .split('   DESC: ')[0];

                                setLabelFile(selectedFile);

                                if (labelName) {
                                    let lname = labelName;
                                    if (labelName.slice(-1) !== ':') {
                                        setLabelName(`${labelName}:`);
                                        lname += ':';
                                    }
                                    setData({
                                        ...data,
                                        label: lname + selectedFile,
                                    });
                                } else {
                                    setData({
                                        ...data,
                                        label: `:${selectedFile}`,
                                    });
                                }
                            }}
                            list="files"
                        />
                        <datalist id="files">
                            {
                                localStorageManager.getFileList()
                                    ? state.fileState
                                        .map((item) => {
                                            const list = [];
                                            const acceptedTypes = ['.v', '.c', '.cpp', '.py', '.m', '.sh'];
                                            let index;
                                            if (item.key.toString().includes('.md')) {
                                                return null;
                                            }
                                            if (item.key.toString().split('/').length > 2) {
                                                return null;
                                            }
                                            if (acceptedTypes.some(
                                                (substring) => item.key.toString().includes(substring),
                                            )) {
                                                const fileName = item.key.toString()
                                                    .split('.')[0]
                                                    .concat('.md');
                                                const matchingFile = mdList.find(
                                                    (ele) => ele.key.toString() === fileName,
                                                );
                                                if (mdCont.get(matchingFile)) {
                                                    list.push(item.key.toString().concat(mdCont.get(matchingFile)));
                                                } else {
                                                    list.push(item.key.toString());
                                                }
                                                indexOfFile.push(indexOfFile[indexOfFile.length - 1] + 1);
                                                index = indexOfFile[indexOfFile.length - 1] + 1;
                                                /* eslint-disable */
                                                return (
                                                    <>
                                                        <label htmlFor="dropdown">
                                                            <option value={list} key={index} />
                                                        </label>
                                                    </>
                                                );
                                                /* eslint-enable */
                                            }
                                            return null;
                                        })
                                    : ''
                            }
                        </datalist>
                    </>
                ) : ''}

                {labelAllowed ? (
                    <>
                        <div className="nodeSummaryLabel">Summary</div>
                        <textarea
                            className="nodeSummary"
                            placeholder="Enter a short summary of this node"
                            rows={4}
                            value={currentSummary}
                            onChange={(e) => setData({
                                ...data,
                                summary: e.target.value,
                            })}
                        />
                    </>
                ) : ''}

                {/* <div> Width</div>
                <input
                    type="number"
                    value={data.style.width}
                    onChange={(e) => {
                        setWidthSet(true);
                        setStyle({
                            width: Math.min(500, e.target.value),
                        });
                    }}
                /> */}

                {/* <div> Height</div>
                <input
                    type="number"
                    value={data.style.height}
                    onChange={(e) => setStyle({ height: Math.min(200, e.target.value) })}
                /> */}

                {/* <div> Background Color</div>
                <ColorBox
                    color={data.style.backgroundColor}
                    setColor={(color) => setStyle({ backgroundColor: color })}
                    type="light"
                /> */}

                {/* <div> Border Color</div>
                <ColorBox
                    color={data.style.borderColor}
                    setColor={(color) => setStyle({ borderColor: color })}
                    type="dark"
                /> */}

                {/* <div> Border Width</div>
                <input
                    type="number"
                    value={data.style.borderWidth}
                    onChange={(e) => setStyle({ borderWidth: Math.min(30, e.target.value) })}
                /> */}
                {/* <div> Opacity</div>
                <input
                    type="number"
                    step=".01"
                    value={data.style.opacity}
                    onChange={(e) => setStyle({ opacity: Math.min(1, Math.max(0, e.target.value)) })}
                /> */}
            </div>
        </div>
    );
};

export default NodeDetails;
