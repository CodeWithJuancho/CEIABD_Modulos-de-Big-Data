<?xml version="1.0" encoding="UTF-8"?>
<!-- 4 Tabla de ciclos formativos
Creen una plantilla XSLT que genere un fichero .html con una tabla que recopile los datos de cada uno de los ciclos formativos existentes en el archivo XML. -->
<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform" version="1.0">
  <xsl:template match="/">
    <html>
      <h1>Formación Profesional</h1>
      <table>
        <thead>
          <tr>
            <td>Ciclo</td>
            <td>Código</td>
            <td>Grado</td>
            <td>Acceso</td>
            <td>Decreto</td>
          </tr>
        </thead>
        <tbody>
          <xsl:for-each select="//ciclo">
            <tr>
              <td><xsl:value-of select="nombre"/></td>
              <td><xsl:value-of select="@id"/></td>
              <td><xsl:value-of select="grado"/></td>
              <td></td>
              <td><xsl:value-of select="decretoTitulo/@año"/></td>
            </tr>
          </xsl:for-each>
          <xsl:for-each select="//curso_especializacion">
            <tr>
              <td><xsl:value-of select="nombre"/></td>
              <td><xsl:value-of select="@id"/></td>
              <td>Especialización</td>
              <td>
                <ul>
                  <xsl:for-each select="ciclo_previo">
                    <xsl:choose>
                      <xsl:when test="//ciclo[@id = current()]">
                        <li><xsl:value-of select="."/>: <xsl:value-of select="//ciclo[@id = current()]/nombre"/></li>
                      </xsl:when>
                      <xsl:otherwise>
                        <li><xsl:value-of select="."/></li>
                      </xsl:otherwise>
                    </xsl:choose>
                  </xsl:for-each>
                </ul>
              </td>
              <td><xsl:value-of select="decretoTitulo/@año"/></td>
            </tr>
          </xsl:for-each>
        </tbody>
      </table>
      <style>
        table {
        border-collapse: collapse;
        width: 100%;
        }

        th, td {
        border: 1px solid #333;
        padding: 8px;
        text-align: left;
        }
      </style>
    </html>
  </xsl:template>
</xsl:stylesheet>