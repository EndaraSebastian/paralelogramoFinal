function gradosARadianes(grados) {
  return grados * Math.PI / 180;
}

function esfericaACartesiana(r, thetaGrados, phiGrados) {
  const theta = gradosARadianes(thetaGrados);
  const phi = gradosARadianes(phiGrados);
  const x = r * Math.sin(theta) * Math.cos(phi);
  const y = r * Math.sin(theta) * Math.sin(phi);
  const z = r * Math.cos(theta);
  return [x, y, z];
}

function actualizarPlaceholders() {
  const tipo = document.getElementById("tipoCoordenadas").value;
  const inputA = document.getElementById("vectorA");
  const inputB = document.getElementById("vectorB");

  if (tipo === "esfericas") {
    inputA.placeholder = "r, θ (grados), φ (grados)";
    inputB.placeholder = "r, θ (grados), φ (grados)";
  } else {
    inputA.placeholder = "x, y, z";
    inputB.placeholder = "x, y, z";
  }
}

// Esta función se llama cuando se hace clic en el botón
function graficar() {
  const tipo = document.getElementById("tipoCoordenadas").value;

  let a, b;

  if (tipo === "cartesianas") {
    a = document.getElementById("vectorA").value.split(',').map(Number);
    b = document.getElementById("vectorB").value.split(',').map(Number);
  } else {
    const esfericaA = document.getElementById("vectorA").value.split(',').map(Number);
    const esfericaB = document.getElementById("vectorB").value.split(',').map(Number);

    if (esfericaA.length !== 3 || esfericaB.length !== 3) {
      alert("Debe ingresar 3 valores separados por comas (r, θ, φ) para coordenadas esféricas.");
      return;
    }

    a = esfericaACartesiana(...esfericaA);
    b = esfericaACartesiana(...esfericaB);
  }

  if (a.length !== 3 || b.length !== 3 || a.some(isNaN) || b.some(isNaN)) {
    alert("Ingresar tres números separados por comas.");
    return;
  }

  const cp = math.cross(a, b);
  const area = math.norm(cp).toFixed(2);

  const textoHTML = `
    <div class="procedimiento-elegante">
      <p><strong>Fórmula: S = |𝐚 × 𝐛|</strong></p>

      <p><strong>𝐚</strong> = (${a.join(', ')})</p>
      <p><strong>𝐛</strong> = (${b.join(', ')})</p>

      <p><strong>Producto cruzado 𝐚 × 𝐛:</strong></p>
      <p>= ( ${a[1]}×${b[2]} − ${a[2]}×${b[1]} , 
             ${a[2]}×${b[0]} − ${a[0]}×${b[2]} , 
             ${a[0]}×${b[1]} − ${a[1]}×${b[0]} )</p>

      <p>= ( ${a[1]*b[2]} − ${a[2]*b[1]} , 
             ${a[2]*b[0]} − ${a[0]*b[2]} , 
             ${a[0]*b[1]} − ${a[1]*b[0]} )</p>

      <p>= ( ${cp[0]} , ${cp[1]} , ${cp[2]} )</p>

      <p><strong>Área =</strong> √(${cp[0]}² + ${cp[1]}² + ${cp[2]}²) = <strong>${area} u² </strong></p>
    </div>
  `;
  document.getElementById("proceso").innerHTML = textoHTML;

  const v0 = [0, 0, 0];
  const v1 = a;
  const v2 = math.add(a, b);
  const v3 = b;

  const x = [v0[0], v1[0], v2[0], v3[0], v0[0]];
  const y = [v0[1], v1[1], v2[1], v3[1], v0[1]];
  const z = [v0[2], v1[2], v2[2], v3[2], v0[2]];

  const traceParalelogramo = {
    type: 'scatter3d',
    mode: 'lines+markers',
    x: x,
    y: y,
    z: z,
    line: { color: 'orange', width: 6 },
    marker: { size: 4, color: 'orange' },
    name: 'Paralelogramo',
    hoverinfo: 'skip'
  };

  const traceV1 = {
    type: 'scatter3d',
    mode: 'lines+markers',
    x: [0, a[0]],
    y: [0, a[1]],
    z: [0, a[2]],
    line: { color: 'red', width: 4 },
    marker: { size: 4, color: 'red' },
    name: 'Vector A',
    hoverinfo: 'skip'
  };

  const traceV2 = {
    type: 'scatter3d',
    mode: 'lines',
    x: [0, b[0]],
    y: [0, b[1]],
    z: [0, b[2]],
    line: { color: 'green', width: 4 },
    name: 'Vector B',
    hoverinfo: 'skip'
  };

  const traceNormal = {
    type: 'scatter3d',
    mode: 'lines',
    x: [0, cp[0]],
    y: [0, cp[1]],
    z: [0, cp[2]],
    line: { color: 'blue', width: 4 },
    name: 'Resultante',
    visible: false,
    hoverinfo: 'text',
    text: ['', `|R| = ${area} u`]
  };

  const layout = {
    margin: { l: 0, r: 0, b: 0, t: 0 },
    scene: {
      xaxis: { title: 'X' },
      yaxis: { title: 'Y' },
      zaxis: { title: 'Z' }
    },
    showlegend: true,
  };

  const traceSuperficie = {
    type: 'mesh3d',
    x: [v0[0], v1[0], v2[0], v3[0]],
    y: [v0[1], v1[1], v2[1], v3[1]],
    z: [v0[2], v1[2], v2[2], v3[2]],
    i: [0], j: [1], k: [3],
    opacity: 0.5,
    color: 'orange',
    showscale: false,
    name: 'Superficie',
    hoverinfo: 'text',
    text: [`Superficie = ${area} u²`]
  };

  const traceSuperficie2 = {
    type: 'mesh3d',
    x: [v1[0], v2[0], v3[0], v0[0]],
    y: [v1[1], v2[1], v3[1], v0[1]],
    z: [v1[2], v2[2], v3[2], v0[2]],
    i: [0], j: [1], k: [2],
    opacity: 0.5,
    color: 'orange',
    showscale: false,
    name: 'Superficie',
    hoverinfo: 'text',
    text: [`Superficie = ${area} u²`]
  };

  Plotly.newPlot('plot', [
    traceSuperficie,
    traceSuperficie2,
    traceParalelogramo,
    traceV1,
    traceV2,
    traceNormal
  ], layout);

  document.getElementById("toggleNormal").addEventListener("change", function () {
    const visible = this.checked;
    Plotly.restyle("plot", { visible: [visible] }, [5]);
  });

  document.getElementById("toggleSuperficie").addEventListener("change", function () {
    const visible = this.checked;
    Plotly.restyle("plot", { visible: visible }, [0, 1, 2]);
  });
}

// 👇👇👇 IMPORTANTE: expone las funciones al HTML
window.graficar = graficar;
window.actualizarPlaceholders = actualizarPlaceholders;
