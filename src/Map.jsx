import React from "react";

const points = [
  [24, 16],
  [61, 28],
  [78, 52],
  [39, 50],
  [18, 76],
  [65, 82],
];
function Terrain() {
  return (
    <svg aria-hidden="true" viewBox="0 0 600 500" preserveAspectRatio="none">
      <defs>
        <g id="tree" stroke="#183D31" strokeWidth="2" strokeLinejoin="round">
          <path fill="#879576" d="M0 0l-10 21h5l-8 12H13L5 21h5Z" />
          <path d="M0 20v20" />
        </g>
        <g id="grove">
          <use href="#tree" />
          <use href="#tree" x="30" y="-10" />
          <use href="#tree" x="15" y="12" />
        </g>
        <g id="hill">
          {Array.from({ length: 24 }, (_, i) => (
            <path
              key={i}
              transform={"scale(" + (1 - i * 0.038) + ")"}
              d="M-180 0Q-170 -140 -80 -130T90 -120Q160 -150 170 -25T40 110T-180 0Z"
              fill="none"
              stroke="#B39B80"
              strokeWidth="1.5"
            />
          ))}
        </g>
      </defs>
      <path
        fill="#879576"
        fillOpacity=".29"
        d="M0 0H420Q380 70 245 51T0 260ZM600 310Q450 290 421 374T100 500H600Z"
      />
      <g opacity=".44">
        <use href="#hill" transform="translate(40 14) scale(1.7)" />
        <use href="#hill" transform="translate(590 489) scale(2.2 1.4)" />
        <use href="#hill" transform="translate(30 350) scale(.8)" />
      </g>
      <path
        d="M300 -5C255 115 442 74 357 202S251 369 336 513"
        fill="none"
        stroke="#879576"
        strokeWidth="11"
      />
      <path
        d="M144 80C221 6 266 140 366 140S557 141 468 260S328 177 234 250S34 247 108 380S241 331 390 410"
        fill="none"
        stroke="#252B28"
        strokeWidth="4"
        strokeDasharray="8 7"
        strokeLinecap="round"
      />
      {[
        [52, 121],
        [205, 161],
        [447, 55],
        [527, 293],
        [190, 345],
        [422, 339],
        [31, 420],
      ].map(([x, y]) => (
        <use key={x} href="#grove" x={x} y={y} />
      ))}
      <g stroke="#183D31" strokeWidth="2" fill="#F3EFE4" strokeLinejoin="round">
        <path d="M24 80l49-58 18 27 15-11 20 42H24ZM54 45l18-23 13 20-12-5-7 11Z" />
        <path d="M503 229v-37l27-19 27 19v37Zm-7-36 34-24 34 24M523 229v-21h13v21M39 364v-47h8v8h9v-8h8v47Zm25-24h22v24H64M181 230v-40l13-17 13 17v40ZM181 190h26M190 198v9" />
      </g>
      <text x="550" y="33" fill="#183D31" fontSize="16">
        N
      </text>
      <path fill="#183D31" d="M556 39l-9 33 9-7 9 7Z" />
    </svg>
  );
}
export default function Map({ index, select, ids, route, labels }) {
  return (
    <div className="map">
      <Terrain />
      {points.map(([x, y], i) => (
        <button
          key={route[i].id}
          aria-label={route[i].name}
          aria-pressed={index === i}
          style={{ left: x + "%", top: y + "%" }}
          onClick={() => select(i)}
        >
          {i + 1}
          <span>
            {labels[i]}
            {ids.includes(route[i].id) ? " ✓" : ""}
          </span>
        </button>
      ))}
    </div>
  );
}
